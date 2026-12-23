// Bare consumer of the installed Img2Num package (see issue #851).
#include <cstdint>
#include <exception>
#include <img2num.h>
#include <iostream>
#include <string>
#include <vector>

int main() {
    const int width = 64;
    const int height = 64;

    // Opaque RGBA gradient
    std::vector<std::uint8_t> pixels(width * height * 4, 255);
    for (int y = 0; y < height; ++y) {
        for (int x = 0; x < width; ++x) {
            pixels[(y * width + x) * 4 + 0] = static_cast<std::uint8_t>(x * 4);
            pixels[(y * width + x) * 4 + 1] = static_cast<std::uint8_t>(y * 4);
        }
    }

    try {
        // image_to_svg is GPU-backed, so linking it needs Dawn
        const std::string svg =
            img2num::image_to_svg(pixels.data(), width, height, img2num::ImageToSvgConfig {});
        std::cout << "image_to_svg returned " << svg.size() << " bytes\n";
        return svg.empty() ? 1 : 0;
    } catch (const std::exception& error) {
        std::cerr << "Img2Num failed: " << error.what() << '\n';
        return 1;
    }
}
