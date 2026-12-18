// Converts an image file to an SVG file with Img2Num.
// Usage: my_app <input image> <output.svg>

#define STB_IMAGE_IMPLEMENTATION
#include "stb_image.h"

#include <exception>
#include <fstream>
#include <img2num.h>
#include <iostream>
#include <string>

int main(int argc, char** argv) {
    if (argc < 3) {
        std::cerr << "Usage: " << argv[0] << " <input image> <output.svg>\n";
        return 1;
    }

    // Img2Num works on raw RGBA pixels, so ask stb_image for 4 channels.
    int width = 0;
    int height = 0;
    int channels = 0;
    unsigned char* pixels = stbi_load(argv[1], &width, &height, &channels, 4);
    if (pixels == nullptr) {
        std::cerr << "Could not read " << argv[1] << ": " << stbi_failure_reason() << '\n';
        return 1;
    }

    // Start from the library defaults, then change what you need.
    img2num::ImageToSvgConfig config;
    config.kmeans.k = 32; // number of colors in the SVG (default: 16)

    // image_to_svg runs the whole pipeline and reports failures as exceptions.
    std::string svg;
    try {
        svg = img2num::image_to_svg(pixels, width, height, config);
    } catch (const std::exception& error) {
        std::cerr << "Img2Num failed: " << error.what() << '\n';
        stbi_image_free(pixels);
        return 1;
    }
    stbi_image_free(pixels);

    std::ofstream file(argv[2]);
    if (!file) {
        std::cerr << "Could not open " << argv[2] << " for writing\n";
        return 1;
    }
    file << svg;

    std::cout << "Wrote " << argv[2] << '\n';
    return 0;
}
