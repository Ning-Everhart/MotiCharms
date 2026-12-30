// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "MotiBubbles",
    platforms: [
        .iOS(.v16),
        .macOS(.v13)
    ],
    products: [
        .library(
            name: "MotiBubbles",
            targets: ["MotiBubbles"]
        )
    ],
    targets: [
        .target(
            name: "MotiBubbles",
            resources: [
                .process("Resources")
            ]
        ),
        .testTarget(
            name: "MotiBubblesTests",
            dependencies: ["MotiBubbles"]
        )
    ]
)
