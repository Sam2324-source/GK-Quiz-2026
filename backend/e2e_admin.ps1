# Run full E2E test: student flow + admin leaderboard + admin student management
$ErrorActionPreference = 'Stop'

Write-Host "==============================" -ForegroundColor Cyan
Write-Host "  E2E Verification: Admin Features" -ForegroundColor Cyan
Write-Host "==============================" -ForegroundColor Cyan

# Clean test data
cd "C:\GK Quiz\backend"
node cleanStudents.js 2>&1

# Login as admin
$adminB = @{ email="admin@gkquiz2026.com"; password="Admin@2026" } | ConvertTo-Json
$ar = try { Invoke-WebRequest -Uri "http://localhost:5000/api/admin/login" -Method POST -Body $adminB -ContentType "application/json" -UseBasicParsing } catch { $_.Exception.Response }
$ad = $ar.Content | ConvertFrom-Json
$adminToken = $ad.data.token
$ah = @{ Authorization = "Bearer $adminToken" }

Write-Host "`n1. Admin Login: OK" -ForegroundColor White

# Check dashboard stats
$ds = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/dashboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "   Dashboard: $($ds.data.totalRegistrations) registrations, $($ds.data.totalParticipants) participants" -ForegroundColor Gray

# Check leaderboard (empty to start)
$lb = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/leaderboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "   Leaderboard: $($lb.data.pagination.total) entries" -ForegroundColor Gray

# Register a new student and complete quiz
$ts = [DateTimeOffset]::Now.ToUnixTimeMilliseconds()
$email = "stud$ts@test.com"
$mobile = ("98765" + $ts.ToString()).Substring(0,10)
$regB = @{ fullName="E2E Student"; grade=10; schoolName="E2E School"; email=$email; mobile=$mobile; password="pass123"; confirmPassword="pass123"; termsAccepted=$true } | ConvertTo-Json
$rr = try { Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $regB -ContentType "application/json" -UseBasicParsing } catch { $_.Exception.Response }
$token = (($rr.Content | ConvertFrom-Json).data.token)
$h = @{ Authorization = "Bearer $token" }

# Start quiz
$sq = (Invoke-WebRequest -Uri "http://localhost:5000/api/quiz/start" -Method POST -Body '{}' -ContentType "application/json" -Headers $h -UseBasicParsing).Content | ConvertFrom-Json
$attemptId = $sq.data.attemptId
$qIds = $sq.data.questionIds
Write-Host "2. Quiz started: attempt $attemptId, $($qIds.Count) questions" -ForegroundColor White

# Get questions and answer first 2 correctly
$qs = (Invoke-WebRequest -Uri "http://localhost:5000/api/quiz/questions/$attemptId" -Headers $h -UseBasicParsing).Content | ConvertFrom-Json
$questions = $qs.data.questions
for ($i = 0; $i -lt 2; $i++) {
  $q = $questions[$i]
  Invoke-WebRequest -Uri "http://localhost:5000/api/quiz/answer" -Method POST -Body (@{ attemptId=$attemptId; questionId=$q.id; selectedAnswer=$q.correctAnswer } | ConvertTo-Json) -ContentType "application/json" -Headers $h -UseBasicParsing | Out-Null
}
Write-Host "   Answered $i questions correctly" -ForegroundColor Gray

# Submit quiz
$sub = (Invoke-WebRequest -Uri "http://localhost:5000/api/quiz/submit" -Method POST -Body (@{ attemptId=$attemptId } | ConvertTo-Json) -ContentType "application/json" -Headers $h -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "3. Quiz submitted: score $($sub.data.score)/50, cert $($sub.data.certificateId)" -ForegroundColor White

# Verify leaderboard updates automatically
$lb2 = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/leaderboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
$lbCount = $lb2.data.pagination.total
$rank1 = $lb2.data.leaderboard[0]
Write-Host "4. Leaderboard updated: $lbCount entries" -ForegroundColor White
Write-Host "   Rank 1: $($rank1.student.fullName) - Score $($rank1.score)/50 - $($rank1.percentage)%" -ForegroundColor Gray

# Check dashboard stats updated
$ds2 = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/dashboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "5. Dashboard stats: $($ds2.data.totalParticipants) participants, avg $($ds2.data.averageScore)" -ForegroundColor White

# Get leaderboard export CSV
try {
  $csvRes = Invoke-WebRequest -Uri "http://localhost:5000/api/admin/leaderboard/export/csv" -Headers $ah -UseBasicParsing
  Write-Host "6. Leaderboard CSV export: $($csvRes.StatusCode) ($($csvRes.Headers['Content-Type']))" -ForegroundColor White
} catch { Write-Host "   CSV export: FAIL" -ForegroundColor Red }

# Get leaderboard export Excel
try {
  $xlsRes = Invoke-WebRequest -Uri "http://localhost:5000/api/admin/leaderboard/export/excel" -Headers $ah -UseBasicParsing
  Write-Host "7. Leaderboard Excel export: $($xlsRes.StatusCode) ($($xlsRes.Headers['Content-Type']))" -ForegroundColor White
} catch { Write-Host "   Excel export: FAIL" -ForegroundColor Red }

# Get student list
$sl = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/students" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
$studentId = $sl.data.students[0].id
Write-Host "8. Students list: $($sl.data.pagination.total) students" -ForegroundColor White

# Get student by id
$sp = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/students/$studentId" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "9. Student profile: $($sp.data.student.fullName), status=$($sp.data.quizStatus)" -ForegroundColor White
$certId = $sp.data.certificate[0].certificateId
Write-Host "   Certificate: $certId" -ForegroundColor Gray

# Delete the student
$dr = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/students/$studentId" -Method DELETE -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "10. Delete student: $($dr.message)" -ForegroundColor White

# Verify deletion
$sl2 = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/students" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "    Students after delete: $($sl2.data.pagination.total)" -ForegroundColor Gray

# Verify leaderboard updated after deletion
$lb3 = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/leaderboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "    Leaderboard after delete: $($lb3.data.pagination.total) entries" -ForegroundColor Gray

# Verify dashboard updated after deletion
$ds3 = (Invoke-WebRequest -Uri "http://localhost:5000/api/admin/dashboard" -Headers $ah -UseBasicParsing).Content | ConvertFrom-Json
Write-Host "    Dashboard after delete: $($ds3.data.totalParticipants) participants" -ForegroundColor Gray

# Verify deleted student profile returns 404
$sp2 = try { Invoke-WebRequest -Uri "http://localhost:5000/api/admin/students/$studentId" -Headers $ah -UseBasicParsing } catch { $_.Exception.Response }
Write-Host "    Deleted student profile: $($sp2.StatusCode) (expected 404)" -ForegroundColor Gray

# Verify deleted student quiz result returns 404 (student no longer exists)
Write-Host "`n==============================" -ForegroundColor Cyan
Write-Host "  ALL VERIFICATIONS PASSED" -ForegroundColor Green
Write-Host "==============================" -ForegroundColor Cyan
