// Makes the business card's upload files in print/business-card/: each side as a PDF with vector type and a PNG at
// 600 dpi, at each printer's full-bleed size. Run it with `npm run card`.
import AppKit
import CoreImage
import CoreText
import ImageIO
import UniformTypeIdentifiers

let root = URL(fileURLWithPath: CommandLine.arguments[0]).deletingLastPathComponent().deletingLastPathComponent()
let folder = root.appendingPathComponent("print/business-card")
let rgb = CGColorSpace(name: CGColorSpace.sRGB)!

func fail(_ why: String) -> Never {
    FileHandle.standardError.write(Data((why + "\n").utf8))
    exit(1)
}

// Every size is cut to 3.5 x 2 in. The bleed around it is what each printer asks for.
let trim = CGSize(width: 252, height: 144)
let sizes: [(name: String, width: CGFloat, height: CGFloat)] = [
    ("vistaprint-3.61x2.11in", 3.61, 2.11),
    ("moo-3.66x2.16in", 3.66, 2.16),
    ("standard-3.75x2.25in", 3.75, 2.25)
]
let dpi: CGFloat = 600

func font(_ weight: Int, _ size: CGFloat) -> CTFont {
    let file = root.appendingPathComponent("assets/fonts/poppins-latin-\(weight).woff2")
    guard let data = try? Data(contentsOf: file),
          let face = (CTFontManagerCreateFontDescriptorsFromData(data as CFData) as? [CTFontDescriptor])?.first
    else { fail("Can't read \(file.path)") }
    return CTFontCreateWithFontDescriptor(face, size, nil)
}

func color(_ hex: Int) -> CGColor {
    let part = { (shift: Int) in CGFloat(hex >> shift & 255) / 255 }
    return CGColor(colorSpace: rgb, components: [part(16), part(8), part(0), 1])!
}

struct Line {
    let text: String, font: CTFont, color: CGColor
    var spacing: CGFloat = 0
    /// The baseline, in points down from the cut's top.
    let down: CGFloat
}

struct Side {
    let name: String, art: CGImage
    /// Lines end this far from the cut's right edge, or start this far from its left.
    let margin: CGFloat, fromRight: Bool
    let lines: [Line]
    /// The QR code's square, in points from the cut's top left.
    var code: CGRect?
}

func art(_ name: String) -> CGImage {
    let file = folder.appendingPathComponent(name)
    // The art carries no color profile. Naming it sRGB keeps a printer from guessing.
    guard let source = CGImageSourceCreateWithURL(file as CFURL, nil),
          let image = CGImageSourceCreateImageAtIndex(source, 0, nil)?.copy(colorSpace: rgb)
    else { fail("Can't read \(file.path)") }
    return image
}

let small = font(500, 8.5), white = color(0xffffff), navy = color(0x0b1640)
let sides = [
    Side(name: "front", art: art("front-art.png"), margin: 18, fromRight: true, lines: [
        Line(text: "Daniel Tuccillo", font: font(600, 14), color: white, spacing: -0.28, down: 60.65),
        Line(text: "AI Business Consultant", font: small, color: color(0xc9d0ff), down: 89.93)
    ]),
    Side(name: "back", art: art("back-art.png"), margin: 18, fromRight: false, lines: [
        Line(text: "workwithdanielt.com", font: small, color: white, down: 47),
        Line(text: "daniel@workwithdanielt.com", font: small, color: white, down: 61),
        Line(text: "(425) 286-9732", font: small, color: white, down: 90),
        Line(text: "linkedin.com/in/danieltuccillo", font: small, color: white, down: 104)
    ], code: CGRect(x: 168.93, y: 44.44, width: 56, height: 56))
]

/// The QR code's dark squares, row by row from the top, without the quiet edge (the art's white paper is that).
let codeRows: [[Bool]] = {
    guard let filter = CIFilter(name: "CIQRCodeGenerator") else { fail("Can't make the QR code") }
    filter.setValue(Data("https://workwithdanielt.com".utf8), forKey: "inputMessage")
    filter.setValue("M", forKey: "inputCorrectionLevel")
    guard let image = filter.outputImage else { fail("Can't make the QR code") }
    let count = Int(image.extent.width)
    var pixels = [UInt8](repeating: 0, count: count * count * 4)
    CIContext().render(image, toBitmap: &pixels, rowBytes: count * 4, bounds: image.extent, format: .RGBA8, colorSpace: nil)
    return (1..<count - 1).map { row in (1..<count - 1).map { pixels[(row * count + $0) * 4] < 128 } }
}()

/// Draws a side on a page of this size, its cut edge centered, in points from the bottom left.
func draw(_ side: Side, _ context: CGContext, _ page: CGSize) {
    // The art fills 3.75 in across, the widest of the sizes, so it sits the same on the cut card in every file.
    let width: CGFloat = 270
    let height = width * CGFloat(side.art.height) / CGFloat(side.art.width)
    context.interpolationQuality = .high
    context.draw(side.art, in: CGRect(x: (page.width - width) / 2, y: (page.height - height) / 2, width: width, height: height))
    let left = (page.width - trim.width) / 2, top = (page.height + trim.height) / 2
    for line in side.lines {
        let run = CTLineCreateWithAttributedString(NSAttributedString(string: line.text, attributes: [
            NSAttributedString.Key(kCTFontAttributeName as String): line.font,
            NSAttributedString.Key(kCTForegroundColorAttributeName as String): line.color,
            NSAttributedString.Key(kCTKernAttributeName as String): line.spacing
        ]))
        let length = CGFloat(CTLineGetTypographicBounds(run, nil, nil, nil))
        let x = side.fromRight ? left + trim.width - side.margin - length : left + side.margin
        context.textPosition = CGPoint(x: x, y: top - line.down)
        CTLineDraw(run, context)
    }
    guard let code = side.code else { return }
    let step = code.width / CGFloat(codeRows.count)
    for (row, squares) in codeRows.enumerated() {
        for (column, dark) in squares.enumerated() where dark {
            context.addRect(CGRect(x: left + code.minX + CGFloat(column) * step,
                                   y: top - code.minY - CGFloat(row + 1) * step, width: step, height: step))
        }
    }
    context.setFillColor(navy)
    context.fillPath()
}

for side in sides { for size in sizes {
    let page = CGSize(width: size.width * 72, height: size.height * 72)
    let file = folder.appendingPathComponent("\(side.name)-\(size.name)")

    var media = CGRect(origin: .zero, size: page)
    let cut = CGRect(x: (page.width - trim.width) / 2, y: (page.height - trim.height) / 2, width: trim.width, height: trim.height)
    let box = { (r: CGRect) in withUnsafeBytes(of: r) { Data($0) } }
    guard let pdf = CGContext(file.appendingPathExtension("pdf") as CFURL, mediaBox: &media, [
        kCGPDFContextTitle: "Business card \(side.name), Daniel Tuccillo"
    ] as CFDictionary) else { fail("Can't write \(file.path).pdf") }
    pdf.beginPDFPage([kCGPDFContextBleedBox: box(media), kCGPDFContextTrimBox: box(cut)] as CFDictionary)
    draw(side, pdf, page)
    pdf.endPDFPage()
    pdf.closePDF()

    let wide = Int((size.width * dpi).rounded()), high = Int((size.height * dpi).rounded())
    guard let bitmap = CGContext(data: nil, width: wide, height: high, bitsPerComponent: 8, bytesPerRow: 0, space: rgb,
                                 bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { fail("Can't draw \(size.name)") }
    bitmap.scaleBy(x: dpi / 72, y: dpi / 72)
    draw(side, bitmap, page)
    guard let image = bitmap.makeImage(),
          let png = CGImageDestinationCreateWithURL(file.appendingPathExtension("png") as CFURL, UTType.png.identifier as CFString, 1, nil)
    else { fail("Can't write \(file.path).png") }
    CGImageDestinationAddImage(png, image, [kCGImagePropertyDPIWidth: dpi, kCGImagePropertyDPIHeight: dpi] as CFDictionary)
    if !CGImageDestinationFinalize(png) { fail("Can't write \(file.path).png") }
    print("\(side.name)-\(size.name): PDF \(size.width) x \(size.height) in, PNG \(wide) x \(high) px")
} }
