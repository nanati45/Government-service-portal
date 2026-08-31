package com.example.backend.service;

import com.cloudinary.Cloudinary;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

@Service
public class CloudinaryService {

    private final Cloudinary cloudinary;

    public CloudinaryService(Cloudinary cloudinary) {
        this.cloudinary = cloudinary;
    }

    public DocumentUploadResult uploadDocument(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Document file is required");
        }

        String resourceType = resolveResourceType(file);
        String extension = extractExtension(file.getOriginalFilename());

        Map<String, Object> uploadParams = new HashMap<>();
        uploadParams.put("resource_type", resourceType);
        uploadParams.put("folder", "government-eservice/documents");
        uploadParams.put("type", "upload");
        uploadParams.put("use_filename", true);
        uploadParams.put("unique_filename", true);

        if (!extension.isEmpty()) {
            uploadParams.put("format", extension);
        }

        Map<?, ?> result = cloudinary.uploader().upload(file.getBytes(), uploadParams);

        return new DocumentUploadResult(
                file.getOriginalFilename(),
                result.get("secure_url").toString(),
                result.get("public_id").toString(),
                file.getContentType());
    }

    private String resolveResourceType(MultipartFile file) {
        String contentType = file.getContentType();
        String filename = file.getOriginalFilename();

        boolean isImage = contentType != null && contentType.startsWith("image/");
        boolean isPdf = (contentType != null && contentType.equals("application/pdf"))
                || (filename != null && filename.toLowerCase().endsWith(".pdf"));

        if (isImage && !isPdf) {
            return "image";
        }
        return "raw";
    }

    private String extractExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "";
        }
        return filename.substring(filename.lastIndexOf('.') + 1).toLowerCase();
    }

    public String getSignedUrl(String publicId, String resourceType) {
        return cloudinary.url()
                .secure(true)
                .resourceType(resourceType)
                .publicId(publicId)
                .generate();
    }

    public record DocumentUploadResult(
            String fileName,
            String fileUrl,
            String publicId,
            String fileType) {
    }
}