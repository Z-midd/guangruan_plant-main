package com.guangruan.plant.controller;

import com.guangruan.plant.common.Result;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@RestController
@RequestMapping("/api/upload")
public class FileUploadController {

    @PostMapping
    public Result<?> uploadFile(@RequestParam("file") MultipartFile file,
                                @RequestParam(value = "dir", defaultValue = "general") String dir) {
        if (file.isEmpty()) {
            return Result.error(400, "请选择文件");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            return Result.error(400, "只能上传图片文件");
        }

        if (file.getSize() > 5 * 1024 * 1024) {
            return Result.error(400, "文件大小不能超过5MB");
        }

        try {
            String projectDir = System.getProperty("user.dir");
            String filename = UUID.randomUUID().toString() + getExtension(file.getOriginalFilename());
            String relativePath = "/images/" + dir + "/" + filename;

            // 同时保存到 src 和 target 两个目录
            String srcPath = projectDir + "/src/main/resources/static/images/" + dir + "/";
            String targetPath = projectDir + "/target/classes/static/images/" + dir + "/";

            saveFile(file, srcPath, filename);
            saveFile(file, targetPath, filename);

            return Result.success(relativePath);
        } catch (IOException e) {
            e.printStackTrace();
            return Result.error(500, "文件上传失败：" + e.getMessage());
        }
    }

    private void saveFile(MultipartFile file, String dirPath, String filename) throws IOException {
        Path targetDir = Paths.get(dirPath);
        if (!Files.exists(targetDir)) {
            Files.createDirectories(targetDir);
        }
        Path targetFile = targetDir.resolve(filename);
        try (InputStream in = file.getInputStream();
             OutputStream out = Files.newOutputStream(targetFile)) {
            byte[] buffer = new byte[8192];
            int bytesRead;
            while ((bytesRead = in.read(buffer)) != -1) {
                out.write(buffer, 0, bytesRead);
            }
        }
    }

    private String getExtension(String originalFilename) {
        if (originalFilename != null && originalFilename.contains(".")) {
            return originalFilename.substring(originalFilename.lastIndexOf("."));
        }
        return ".jpg";
    }
}
