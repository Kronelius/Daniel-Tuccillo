// Reads the words on each screenshot with macOS's own text reader (Vision) and prints them as JSON:
// { "<path>": ["line", ...] }. Used by `npm run screens` (scripts/check-screen-text.mjs --write).
// Two passes, with and without language correction, so names and figures survive either one.
import Foundation
import ImageIO
import Vision

var out: [String: [String]] = [:]
for path in CommandLine.arguments.dropFirst() {
  guard let source = CGImageSourceCreateWithURL(URL(fileURLWithPath: path) as CFURL, nil),
        let image = CGImageSourceCreateImageAtIndex(source, 0, nil) else {
    FileHandle.standardError.write("Cannot open \(path)\n".data(using: .utf8)!)
    exit(1)
  }
  var lines: [String] = []
  for corrected in [false, true] {
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = corrected
    request.minimumTextHeight = 0
    try VNImageRequestHandler(cgImage: image).perform([request])
    for line in (request.results ?? []).compactMap({ $0.topCandidates(1).first?.string }) where !lines.contains(line) {
      lines.append(line)
    }
  }
  out[path] = lines
}
let data = try JSONSerialization.data(withJSONObject: out, options: [.sortedKeys])
FileHandle.standardOutput.write(data)
