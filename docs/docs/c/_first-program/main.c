// Converts an image file to an SVG file with Img2Num.
// Usage: my_app <input image> <output.svg>

#define STB_IMAGE_IMPLEMENTATION
#include "stb_image.h"

#include <cimg2num.h>
#include <cimg2num/img2num_error_t.h>
#include <stdio.h>
#include <stdlib.h>

int main(int argc, char** argv) {
    if (argc < 3) {
        fprintf(stderr, "Usage: %s <input image> <output.svg>\n", argv[0]);
        return 1;
    }

    // Img2Num works on raw RGBA pixels, so ask stb_image for 4 channels.
    int width = 0;
    int height = 0;
    int channels = 0;
    unsigned char* pixels = stbi_load(argv[1], &width, &height, &channels, 4);
    if (pixels == NULL) {
        fprintf(stderr, "Could not read %s: %s\n", argv[1], stbi_failure_reason());
        return 1;
    }

    // Start from the library defaults, then change what you need.
    img2num_ImageToSvgConfig config = img2num_ImageToSvgConfig_default();
    config.kmeans.k = 32; // number of colors in the SVG (default: 16)

    // img2num_image_to_svg runs the whole pipeline. It returns a string that you
    // must release with free(), or NULL on failure.
    char* svg = img2num_image_to_svg(pixels, width, height, &config);
    stbi_image_free(pixels);
    if (svg == NULL) {
        fprintf(stderr, "Img2Num failed: %s\n", img2num_get_last_error_message());
        return 1;
    }

    FILE* file = fopen(argv[2], "w");
    if (file == NULL) {
        fprintf(stderr, "Could not open %s for writing\n", argv[2]);
        free(svg);
        return 1;
    }
    fputs(svg, file);
    fclose(file);
    free(svg);

    printf("Wrote %s\n", argv[2]);
    return 0;
}
