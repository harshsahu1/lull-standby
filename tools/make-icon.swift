// Draws the app icon: a dusk sky over still water, with the sun on the horizon.
// Usage: swift tools/make-icon.swift LullStandby/Assets.xcassets/AppIcon.appiconset/icon-1024.png
import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let size = 1024
let space = CGColorSpace(name: CGColorSpace.sRGB)!
// App icons must be opaque, so the bitmap has no alpha channel.
let ctx = CGContext(data: nil, width: size, height: size, bitsPerComponent: 8, bytesPerRow: 0,
                    space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!

func color(_ hex: UInt32, _ alpha: CGFloat = 1) -> CGColor {
    CGColor(colorSpace: space, components: [CGFloat((hex >> 16) & 0xff) / 255, CGFloat((hex >> 8) & 0xff) / 255,
                                            CGFloat(hex & 0xff) / 255, alpha])!
}

let S = CGFloat(size)
let horizon: CGFloat = S * 0.40          // Core Graphics counts y from the bottom

// sky
let sky = CGGradient(colorsSpace: space, colors: [color(0x1b2531), color(0x4a5566), color(0xc79f80)] as CFArray,
                     locations: [0, 0.62, 1])!
ctx.drawLinearGradient(sky, start: CGPoint(x: 0, y: S), end: CGPoint(x: 0, y: horizon), options: [.drawsBeforeStartLocation, .drawsAfterEndLocation])

// glow around the sun
let sun = CGPoint(x: S / 2, y: horizon + 34)
let glow = CGGradient(colorsSpace: space, colors: [color(0xf6e3c4, 0.55), color(0xf6e3c4, 0)] as CFArray, locations: [0, 1])!
ctx.drawRadialGradient(glow, startCenter: sun, startRadius: 120, endCenter: sun, endRadius: 430, options: [])

// sun
ctx.setFillColor(color(0xf7e8cd))
ctx.fillEllipse(in: CGRect(x: sun.x - 150, y: sun.y - 150, width: 300, height: 300))

// water covers the lower half of the sun
let water = CGGradient(colorsSpace: space, colors: [color(0x394657), color(0x141b24)] as CFArray, locations: [0, 1])!
ctx.saveGState()
ctx.clip(to: CGRect(x: 0, y: 0, width: S, height: horizon))
ctx.drawLinearGradient(water, start: CGPoint(x: 0, y: horizon), end: CGPoint(x: 0, y: 0), options: [])
ctx.restoreGState()

// the sun's reflection as a few soft ripples
for i in 0..<6 {
    let fi = CGFloat(i)
    let width = 330 - fi * 46
    let height = 13 - fi * 1.4
    let y = horizon - 46 - fi * 50
    ctx.setFillColor(color(0xf7e8cd, 0.62 - fi * 0.08))
    let rect = CGRect(x: S / 2 - width / 2, y: y - height / 2, width: width, height: height)
    ctx.addPath(CGPath(roundedRect: rect, cornerWidth: height / 2, cornerHeight: height / 2, transform: nil))
    ctx.fillPath()
}

// horizon line
ctx.setFillColor(color(0xf7e8cd, 0.28))
ctx.fill(CGRect(x: 0, y: horizon - 1, width: S, height: 2))

let out = URL(fileURLWithPath: CommandLine.arguments.count > 1 ? CommandLine.arguments[1] : "icon-1024.png")
let dest = CGImageDestinationCreateWithURL(out as CFURL, UTType.png.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dest, ctx.makeImage()!, nil)
guard CGImageDestinationFinalize(dest) else { fatalError("could not write \(out.path)") }
print("wrote \(out.path)")
