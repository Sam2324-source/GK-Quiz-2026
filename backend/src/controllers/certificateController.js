const { PrismaClient } = require("@prisma/client");
const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");
const path = require("path");
const prisma = new PrismaClient();

const generateCertificate = async (req, res) => {
  try {
    const studentId = req.student.id;
    const { attemptId } = req.params;

    const attempt = await prisma.quizAttempt.findFirst({
      where: {
        id: parseInt(attemptId),
        studentId,
        isCompleted: true,
      },
      include: {
        student: true,
        certificate: true,
      },
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: "Completed quiz attempt not found" });
    }

    let certificate = attempt.certificate;
    if (!certificate) {
      certificate = await prisma.certificate.create({
        data: {
          studentId,
          attemptId: attempt.id,
          score: attempt.score,
          percentage: attempt.percentage,
        },
      });
    }

    const qrData = JSON.stringify({
      certificateId: certificate.certificateId,
      student: attempt.student.fullName,
      score: attempt.score,
      percentage: attempt.percentage,
      date: new Date(certificate.issuedAt).toLocaleDateString(),
    });

    const qrCodeDataUrl = await QRCode.toDataURL(qrData, {
      width: 120,
      margin: 1,
      color: { dark: "#1a365d", light: "#ffffff" },
    });

    const qrCodeBase64 = qrCodeDataUrl.split(",")[1];
    const qrCodeBuffer = Buffer.from(qrCodeBase64, "base64");

    const doc = new PDFDocument({
      size: "A4",
      layout: "landscape",
      margins: { top: 40, bottom: 40, left: 50, right: 50 },
    });

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="Certificate_${certificate.certificateId}.pdf"`
    );
    doc.pipe(res);

    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;

    // Outer border
    doc.rect(20, 20, pageWidth - 40, pageHeight - 40).lineWidth(3).stroke("#1a365d");
    doc.rect(30, 30, pageWidth - 60, pageHeight - 60).lineWidth(1).stroke("#c9a84c");

    // Title
    doc
      .font("Helvetica-Bold")
      .fontSize(14)
      .fillColor("#1a365d")
      .text("GENERAL KNOWLEDGE QUIZ 2026", 0, 60, { align: "center" });

    // Certificate heading
    doc
      .font("Helvetica-Bold")
      .fontSize(42)
      .fillColor("#c9a84c")
      .text("CERTIFICATE", 0, 90, { align: "center" });

    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#666666")
      .text("of Achievement", 0, 140, { align: "center" });

    // Decorative line
    doc
      .moveTo(pageWidth / 2 - 100, 168)
      .lineTo(pageWidth / 2 + 100, 168)
      .lineWidth(2)
      .stroke("#c9a84c");

    // Presented to
    doc
      .font("Helvetica")
      .fontSize(14)
      .fillColor("#333333")
      .text("This is proudly presented to", 0, 185, { align: "center" });

    // Student name
    doc
      .font("Helvetica-Bold")
      .fontSize(28)
      .fillColor("#1a365d")
      .text(attempt.student.fullName, 0, 215, { align: "center" });

    // Underline under name
    const nameWidth = doc.widthOfString(attempt.student.fullName);
    doc
      .moveTo(pageWidth / 2 - nameWidth / 2 - 10, 250)
      .lineTo(pageWidth / 2 + nameWidth / 2 + 10, 250)
      .lineWidth(1)
      .stroke("#1a365d");

    // Grade and school info
    doc
      .font("Helvetica")
      .fontSize(13)
      .fillColor("#333333")
      .text(
        `Grade ${attempt.student.grade} | ${attempt.student.schoolName}`,
        0,
        265,
        { align: "center" }
      );

    // Description
    doc
      .font("Helvetica")
      .fontSize(12)
      .fillColor("#555555")
      .text(
        "for successfully participating and achieving an outstanding performance",
        0,
        295,
        { align: "center" }
      );
    doc
      .text(
        `in the General Knowledge Quiz 2026 with a score of ${attempt.score}/${attempt.totalQuestions} (${attempt.percentage}%)`,
        0,
        312,
        { align: "center" }
      );

    // Score highlight box
    doc
      .roundedRect(pageWidth / 2 - 80, 335, 160, 35, 5)
      .fill("#1a365d");
    doc
      .font("Helvetica-Bold")
      .fontSize(16)
      .fillColor("#ffffff")
      .text(`${attempt.percentage}% Score`, 0, 342, { align: "center", width: pageWidth });

    // QR Code
    doc.image(qrCodeBuffer, pageWidth - 150, 390, { width: 80, height: 80 });
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#888888")
      .text("Scan to verify", pageWidth - 150, 472, { width: 80, align: "center" });

    // Certificate ID
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#888888")
      .text(`Certificate ID: ${certificate.certificateId}`, 50, 395);

    // Date
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#888888")
      .text(
        `Date: ${new Date(certificate.issuedAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`,
        50,
        412
      );

    // Organizer signature placeholder
    doc
      .moveTo(80, 470)
      .lineTo(220, 470)
      .lineWidth(1)
      .stroke("#999999");
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#666666")
      .text("Organizer", 80, 475, { width: 140, align: "center" });

    // Director signature placeholder
    doc
      .moveTo(300, 470)
      .lineTo(440, 470)
      .lineWidth(1)
      .stroke("#999999");
    doc
      .font("Helvetica")
      .fontSize(10)
      .fillColor("#666666")
      .text("Director", 300, 475, { width: 140, align: "center" });

    // Logo placeholder
    doc
      .roundedRect(pageWidth / 2 - 30, 405, 60, 60, 5)
      .fill("#f0f0f0")
      .stroke("#cccccc");
    doc
      .font("Helvetica-Bold")
      .fontSize(8)
      .fillColor("#aaaaaa")
      .text("LOGO", pageWidth / 2 - 15, 430);

    doc.end();
  } catch (error) {
    console.error("Generate certificate error:", error);
    res.status(500).json({ success: false, message: "Server error generating certificate" });
  }
};

module.exports = { generateCertificate };
