#include <cstdint>
#include <exception>
#include <img2num.h>
#include <iostream>
#include <string>
#include <vector>

/**
 * @brief Makes a small image, converts it to SVG with Img2Num and prints the SVG.
 *
 * @return 0 when the SVG was printed, and 1 when Img2Num failed or the SVG was empty.
 */
int main() {
    // Img2Num takes raw RGBA pixels: four bytes per pixel, row after row.
    // This image is an opaque gradient: red grows to the right and green downwards.
    const int width = 64;
    const int height = 64;
    std::vector<std::uint8_t> pixels(width * height * 4, 255);
    for (int y = 0; y < height; ++y) {
        for (int x = 0; x < width; ++x) {
            pixels[(y * width + x) * 4 + 0] = static_cast<std::uint8_t>(x * 4);
            pixels[(y * width + x) * 4 + 1] = static_cast<std::uint8_t>(y * 4);
        }
    }

    // The library defaults, with one setting changed.
    img2num::ImageToSvgConfig config {};
    config.kmeans.k = 8; // number of colors in the SVG (default: 16)

    // image_to_svg runs the whole pipeline and reports failures as exceptions.
    // It is GPU-backed, so linking it needs the Dawn inside Img2Num.
    try {
        const std::string svg = img2num::image_to_svg(pixels.data(), width, height, config);
        std::cout << svg << '\n';
        return svg.empty() ? 1 : 0;
    } catch (const std::exception& error) {
        std::cerr << "Img2Num failed: " << error.what() << '\n';
        return 1;
    }
}
