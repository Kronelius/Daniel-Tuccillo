// Makes the business card's upload files in print/business-card/: a PDF with vector type and a PNG at 600 dpi, at each
// printer's full-bleed size. Run it with `npm run card`.
import AppKit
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

// Points from the cut edge: each line ends `right` from the right, with its baseline `down` from the top.
let right: CGFloat = 18
let lines: [(text: String, font: CTFont, color: CGColor, spacing: CGFloat, down: CGFloat)] = [
    ("Daniel Tuccillo", font(600, 14), color(0xffffff), -0.28, 60.65),
    ("AI Business Consultant", font(500, 8.5), color(0xc9d0ff), 0, 89.93)
]

let artFile = folder.appendingPathComponent("front-art.png")
// The art carries no color profile. Naming it sRGB keeps a printer from guessing.
guard let source = CGImageSourceCreateWithURL(artFile as CFURL, nil),
      let art = CGImageSourceCreateImageAtIndex(source, 0, nil)?.copy(colorSpace: rgb)
else { fail("Can't read \(artFile.path)") }

/// Draws the front on a page of this size, its cut edge centered, in points from the bottom left.
func draw(_ context: CGContext, _ page: CGSize) {
    // The art fills 3.75 in across, the widest of the sizes, so it sits the same on the cut card in every file.
    let width: CGFloat = 270
    let height = width * CGFloat(art.height) / CGFloat(art.width)
    context.interpolationQuality = .high
    context.draw(art, in: CGRect(x: (page.width - width) / 2, y: (page.height - height) / 2, width: width, height: height))
    let edge = (page.width + trim.width) / 2, top = (page.height + trim.height) / 2
    for line in lines {
        let run = CTLineCreateWithAttributedString(NSAttributedString(string: line.text, attributes: [
            NSAttributedString.Key(kCTFontAttributeName as String): line.font,
            NSAttributedString.Key(kCTForegroundColorAttributeName as String): line.color,
            NSAttributedString.Key(kCTKernAttributeName as String): line.spacing
        ]))
        let length = CGFloat(CTLineGetTypographicBounds(run, nil, nil, nil))
        context.textPosition = CGPoint(x: edge - right - length, y: top - line.down)
        CTLineDraw(run, context)
    }
}

for size in sizes {
    let page = CGSize(width: size.width * 72, height: size.height * 72)
    let file = folder.appendingPathComponent("front-\(size.name)")

    var media = CGRect(origin: .zero, size: page)
    let cut = CGRect(x: (page.width - trim.width) / 2, y: (page.height - trim.height) / 2, width: trim.width, height: trim.height)
    let box = { (r: CGRect) in withUnsafeBytes(of: r) { Data($0) } }
    guard let pdf = CGContext(file.appendingPathExtension("pdf") as CFURL, mediaBox: &media, [
        kCGPDFContextTitle: "Business card front, Daniel Tuccillo"
    ] as CFDictionary) else { fail("Can't write \(file.path).pdf") }
    pdf.beginPDFPage([kCGPDFContextBleedBox: box(media), kCGPDFContextTrimBox: box(cut)] as CFDictionary)
    draw(pdf, page)
    pdf.endPDFPage()
    pdf.closePDF()

    let wide = Int((size.width * dpi).rounded()), high = Int((size.height * dpi).rounded())
    guard let bitmap = CGContext(data: nil, width: wide, height: high, bitsPerComponent: 8, bytesPerRow: 0, space: rgb,
                                 bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { fail("Can't draw \(size.name)") }
    bitmap.scaleBy(x: dpi / 72, y: dpi / 72)
    draw(bitmap, page)
    guard let image = bitmap.makeImage(),
          let png = CGImageDestinationCreateWithURL(file.appendingPathExtension("png") as CFURL, UTType.png.identifier as CFString, 1, nil)
    else { fail("Can't write \(file.path).png") }
    CGImageDestinationAddImage(png, image, [kCGImagePropertyDPIWidth: dpi, kCGImagePropertyDPIHeight: dpi] as CFDictionary)
    if !CGImageDestinationFinalize(png) { fail("Can't write \(file.path).png") }
    print("front-\(size.name): PDF \(size.width) x \(size.height) in, PNG \(wide) x \(high) px")
}
