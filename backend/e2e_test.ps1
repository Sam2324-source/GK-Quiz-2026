param([switch]$SkipClean)

$ErrorActionPreference = 'Stop'
$api = "http://localhost:5000/api"

# Cleanup previous test data first
if (-not $SkipClean) {
  Write-Host "--- Cleaning previous test data ---" -ForegroundColor Yellow
  cd "C:\GK Quiz\backend"
  node cleanStudents.js 2>&1 | Out-Host
  pm2 restart gk-quiz-backend 2>&1 | Out-Null
  Start-Sleep -Seconds 1
}

$ts = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
$email = "stud$ts@test.com"
$mobile = ("98765" + $ts.ToString()).Substring(0,10)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  GK Quiz End-to-End Test Suite" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Email: $email" -ForegroundColor Gray
Write-Host "Mobile: $mobile" -ForegroundColor Gray
Write-Host ""

$global:passed = 0
$global:failed = 0
$global:total = 0

function Invoke-Api($method, $path, $body, $token) {
    $headers = @{ "Content-Type" = "application/json" }
    if ($token) { $headers["Authorization"] = "Bearer $token" }
    $params = @{
        Uri = "$api$path"
        Method = $method
        Headers = $headers
        UseBasicParsing = $true
    }
    if ($body) { $params["Body"] = ($body | ConvertTo-Json -Compress) }
    try {
        $res = Invoke-WebRequest @params
        $data = $res.Content | ConvertFrom-Json
        return @{ status = $res.StatusCode; data = $data }
    } catch {
        $body = $_.ErrorDetails
        if (-not $body) {
            $body = $_.ErrorDetails.Message
        }
        $httpStatus = [int]$_.Exception.Response.StatusCode
        if (-not $httpStatus) { $httpStatus = 400 }
        $data = $body | ConvertFrom-Json
        return @{ status = $httpStatus; data = $data }
    }
}

function Check($label, $condition, $detail) {
    $global:total++
    if ($condition) {
        $global:passed++
        Write-Host "  [PASS] $label" -ForegroundColor Green
    } else {
        $global:failed++
        if ($detail) {
            Write-Host "  [FAIL] $label ($detail)" -ForegroundColor Red
        } else {
            Write-Host "  [FAIL] $label" -ForegroundColor Red
        }
    }
}

# =========== 1. REGISTER ===========
Write-Host "1. REGISTER" -ForegroundColor White
$body = @{
    fullName = "Test Student $ts"
    grade = 10
    schoolName = "Test High School $ts"
    email = $email
    mobile = $mobile
    password = "Test@123"
    confirmPassword = "Test@123"
    termsAccepted = $true
}
$r = Invoke-Api -method POST -path "/auth/register" -body $body
Check "Status 201" ($r.status -eq 201) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ($r.data.message)
Check "token returned" ($r.data.data.token -ne $null) ""
Check "student returned" ($r.data.data.student -ne $null) ""
$global:studentToken = $r.data.data.token
Write-Host "  Token: $($global:studentToken.Substring(0,20))..."
Write-Host ""

# =========== 2. DUPLICATE EMAIL ===========
Write-Host "2. DUPLICATE EMAIL REJECTION" -ForegroundColor White
$r = Invoke-Api -method POST -path "/auth/register" -body $body
Check "Status 400" ($r.status -eq 400) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "already registered")
Check "message: already registered" $msgOk "$($r.data.message)"
Write-Host ""

# =========== 3. DUPLICATE MOBILE ===========
Write-Host "3. DUPLICATE MOBILE REJECTION" -ForegroundColor White
$body2 = @{
    fullName = "Other User $ts"
    grade = 11
    schoolName = "Other School $ts"
    email = "other$ts@test.com"
    mobile = $mobile
    password = "Test@123"
    confirmPassword = "Test@123"
    termsAccepted = $true
}
$r = Invoke-Api -method POST -path "/auth/register" -body $body2
Check "Status 400" ($r.status -eq 400) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "already registered")
Check "message: already registered" $msgOk "$($r.data.message)"
Write-Host ""

# =========== 4. LOGIN (email) ===========
Write-Host "4. LOGIN (with email)" -ForegroundColor White
$r = Invoke-Api -method POST -path "/auth/login" -body @{ credential=$email; password="Test@123" }
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
Check "token returned" ($r.data.data.token -ne $null) ""
Check "student returned" ($r.data.data.student -ne $null) ""
$global:studentToken = $r.data.data.token
Write-Host ""

# =========== 5. LOGIN (mobile) ===========
Write-Host "5. LOGIN (with mobile)" -ForegroundColor White
$r = Invoke-Api -method POST -path "/auth/login" -body @{ credential=$mobile; password="Test@123" }
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
Write-Host ""

# =========== 6. LOGIN (wrong password) ===========
Write-Host "6. LOGIN (wrong password)" -ForegroundColor White
$r = Invoke-Api -method POST -path "/auth/login" -body @{ credential=$email; password="wrongpass" }
Check "Status 401" ($r.status -eq 401) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "Invalid credentials")
Check "message: Invalid credentials" $msgOk "$($r.data.message)"
Write-Host ""

# =========== 7. LOGIN (nonexistent) ===========
Write-Host "7. LOGIN (nonexistent user)" -ForegroundColor White
$r = Invoke-Api -method POST -path "/auth/login" -body @{ credential="nobody@nowhere.com"; password="pass" }
Check "Status 401" ($r.status -eq 401) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "Invalid credentials")
Check "message: Invalid credentials" $msgOk "$($r.data.message)"
Write-Host ""

# =========== 8. GET /me (valid token) ===========
Write-Host "8. GET /me (valid token)" -ForegroundColor White
$r = Invoke-Api -method GET -path "/auth/me" -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
Check "email matches" ($r.data.data.email -eq $email) "Got $($r.data.data.email)"
Write-Host ""

# =========== 9. GET /me (no token) ===========
Write-Host "9. GET /me (no token)" -ForegroundColor White
$r = Invoke-Api -method GET -path "/auth/me"
Check "Status 401" ($r.status -eq 401) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "No token")
Check "message: no token" $msgOk "$($r.data.message)"
Write-Host ""

# =========== 10. START QUIZ ===========
Write-Host "10. START QUIZ" -ForegroundColor White
$r = Invoke-Api -method POST -path "/quiz/start" -body @{} -token $global:studentToken
Check "Status 200 or 201" (($r.status -eq 200) -or ($r.status -eq 201)) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
$global:attemptId = $r.data.data.attemptId
$global:questionIds = $r.data.data.questionIds
Check "attemptId returned" ($global:attemptId -ne $null) ""
Check "50 question IDs" ($global:questionIds.Count -eq 50) "Got $($global:questionIds.Count)"
Write-Host "  AttemptId: $global:attemptId"
Write-Host "  QuestionIds: $($global:questionIds[0]), $($global:questionIds[1]), $($global:questionIds[2]), ..."
Write-Host ""

# =========== 11. GET QUESTIONS ===========
Write-Host "11. GET QUESTIONS" -ForegroundColor White
$r = Invoke-Api -method GET -path "/quiz/questions/$global:attemptId" -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
$questions = $r.data.data.questions
Check "questions returned" ($questions.Count -gt 0) "Got $($questions.Count)"
# Check correctAnswer is a letter A-D
$allHaveCAnswer = ($questions | Where-Object { $_.correctAnswer -match "^[A-D]$" }).Count -eq $questions.Count
Check "each correctAnswer is letter A-D" $allHaveCAnswer "Some missing"
$allNullSelected = ($questions | Where-Object { $_.selectedAnswer -ne $null }).Count -eq 0
Check "selectedAnswer all null initially" $allNullSelected ""
Write-Host "  Questions loaded: $($questions.Count)"
Write-Host ""

# =========== 12. SAVE CORRECT ANSWER ===========
Write-Host "12. SAVE CORRECT ANSWER" -ForegroundColor White
$q1 = $questions[0]
$r = Invoke-Api -method POST -path "/quiz/answer" -body @{ attemptId=$global:attemptId; questionId=$q1.id; selectedAnswer=$q1.correctAnswer } -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "isCorrect=true" ($r.data.data.isCorrect -eq $true) "Got isCorrect=$($r.data.data.isCorrect)"
Check "selectedAnswer matches sent" ($r.data.data.selectedAnswer -eq $q1.correctAnswer) "Got $($r.data.data.selectedAnswer)"
Write-Host "  Q$($q1.id): correctAnswer=$($q1.correctAnswer) -> selected=$($r.data.data.selectedAnswer) isCorrect=$($r.data.data.isCorrect)"
Write-Host ""

# =========== 13. SAVE WRONG ANSWER ===========
Write-Host "13. SAVE WRONG ANSWER" -ForegroundColor White
$wrongAns = if ($q1.correctAnswer -eq "A") { "B" } else { "A" }
$r = Invoke-Api -method POST -path "/quiz/answer" -body @{ attemptId=$global:attemptId; questionId=$q1.id; selectedAnswer=$wrongAns } -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "isCorrect=false" ($r.data.data.isCorrect -eq $false) "Got isCorrect=$($r.data.data.isCorrect)"
Write-Host "  Changed to $wrongAns -> isCorrect=$($r.data.data.isCorrect)"
Write-Host ""

# =========== 14. SAVE CORRECT AGAIN ===========
Write-Host "14. SAVE CORRECT AGAIN" -ForegroundColor White
$r = Invoke-Api -method POST -path "/quiz/answer" -body @{ attemptId=$global:attemptId; questionId=$q1.id; selectedAnswer=$q1.correctAnswer } -token $global:studentToken
Check "isCorrect=true" ($r.data.data.isCorrect -eq $true) "Got isCorrect=$($r.data.data.isCorrect)"
Write-Host ""

# =========== 15. SUBMIT QUIZ ===========
Write-Host "15. SUBMIT QUIZ" -ForegroundColor White
$r = Invoke-Api -method POST -path "/quiz/submit" -body @{ attemptId=$global:attemptId } -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
Check "score >= 0" ($r.data.data.score -ge 0) "Got score=$($r.data.data.score)"
Check "totalQuestions = 50" ($r.data.data.totalQuestions -eq 50) "Got $($r.data.data.totalQuestions)"
Check "certificateId present" ($r.data.data.certificateId -ne $null) ""
Write-Host "  Score: $($r.data.data.score) / $($r.data.data.totalQuestions)"
Write-Host "  Percentage: $($r.data.data.percentage)%"
Write-Host "  Time taken: $($r.data.data.timeTaken)s"
Write-Host "  Certificate: $($r.data.data.certificateId)"
Write-Host ""

# =========== 16. VIEW RESULTS ===========
Write-Host "16. VIEW RESULTS" -ForegroundColor White
$r = Invoke-Api -method GET -path "/results/my" -token $global:studentToken
Check "Status 200" ($r.status -eq 200) "Got $($r.status)"
Check "success=true" ($r.data.success -eq $true) ""
Check "student returned" ($r.data.data.student -ne $null) ""
Check "attempt returned" ($r.data.data.attempt -ne $null) ""
Check "answers returned" ($r.data.data.answers.Count -ge 1) "Got $($r.data.data.answers.Count)"
Check "certificate returned" ($r.data.data.certificate -ne $null) ""
Check "isCompleted=true" ($r.data.data.attempt.isCompleted -eq $true) "Got $($r.data.data.attempt.isCompleted)"

# Verify answer fields
$a0 = $r.data.data.answers[0]
$caOk = $a0.correctAnswer -and ($a0.correctAnswer -match "^[A-D]$")
Check "correctAnswer letter" $caOk "Got $($a0.correctAnswer)"
$saOk = $a0.selectedAnswer -and ($a0.selectedAnswer -match "^[A-D]$")
Check "selectedAnswer letter" $saOk "Got $($a0.selectedAnswer)"
Check "isCorrect boolean" ($a0.isCorrect -eq $true) "Got $($a0.isCorrect)"
Write-Host "  Answers: $($r.data.data.answers.Count)"
if ($a0 -and $a0.questionText) {
    Write-Host "  Sample: $($a0.questionText.Substring(0,30))..."
    Write-Host "    selected=$($a0.selectedAnswer) correct=$($a0.correctAnswer) isCorrect=$($a0.isCorrect)"
}
Write-Host ""

# =========== 17. INVALID TOKEN REJECTION ===========
Write-Host "17. INVALID TOKEN REJECTION" -ForegroundColor White
$r = Invoke-Api -method GET -path "/auth/me" -token "invalid-token-12345"
Check "Status 401" ($r.status -eq 401) "Got $($r.status)"
$msgOk = $r.data.message -and ($r.data.message -match "Invalid or expired")
Check "message: Invalid or expired" $msgOk "$($r.data.message)"
Write-Host ""

# =========== SUMMARY ===========
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RESULTS: $($global:passed) / $($global:total) passed"
if ($global:failed -gt 0) {
    Write-Host "  FAILED: $($global:failed) tests" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Cyan
    exit 1
} else {
    Write-Host "  ALL TESTS PASSED" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Cyan
}
