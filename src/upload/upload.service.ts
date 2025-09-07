import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import * as fs from 'fs';

@Injectable()
export class UploadService {
  private drive: any;

  constructor(private configService: ConfigService) {
    const oauth2Client = new google.auth.OAuth2(
      this.configService.get('GOOGLE_DRIVE_CLIENT_ID'),
      this.configService.get('GOOGLE_DRIVE_CLIENT_SECRET'),
    );

    oauth2Client.setCredentials({
      refresh_token: this.configService.get('GOOGLE_DRIVE_REFRESH_TOKEN'),
    });

    this.drive = google.drive({ version: 'v3', auth: oauth2Client });
  }

  async uploadFile(file: any, folderId?: string) {
    try {
      const fileMetadata = {
        name: file.originalname,
        parents: folderId ? [folderId] : [this.configService.get('GOOGLE_DRIVE_FOLDER_ID')],
      };

      const media = {
        mimeType: file.mimetype,
        body: fs.createReadStream(file.path),
      };

      const response = await this.drive.files.create({
        resource: fileMetadata,
        media: media,
        fields: 'id,name,size,webViewLink',
      });

      // Clean up temporary file
      fs.unlinkSync(file.path);

      return {
        url: response.data.webViewLink,
        filename: response.data.name,
        size: response.data.size,
        id: response.data.id,
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw new Error('Failed to upload file');
    }
  }

  async deleteFile(fileId: string) {
    try {
      await this.drive.files.delete({ fileId });
      return { message: 'File deleted successfully' };
    } catch (error) {
      console.error('Error deleting file:', error);
      throw new Error('Failed to delete file');
    }
  }
}
