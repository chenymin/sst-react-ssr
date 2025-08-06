import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { render } from './entry-server.js';
import fs from 'fs';
import path from 'path';

// 读取构建后的manifest文件来获取资源路径
let manifest: Record<string, any> = {};
let htmlTemplate = '';

try {
  // 读取manifest.json (这个文件会被包含在Lambda部署包中)
  const manifestPath = path.join(process.cwd(), 'dist/client/.vite/manifest.json');
  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  }
  
  // 读取构建后的HTML模板
  const htmlPath = path.join(process.cwd(), 'dist/client/index.html');
  if (fs.existsSync(htmlPath)) {
    htmlTemplate = fs.readFileSync(htmlPath, 'utf-8');
  }
} catch (error) {
  console.error('Failed to load manifest or HTML template:', error);
}

// 如果没有找到构建文件，使用默认模板
if (!htmlTemplate) {
  htmlTemplate = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>SST React SSR</title>
</head>
<body>
    <div id="root"><!--ssr-outlet--></div>
    <script src="https://my-ssr-app-chenyangmin-myassetsbucket-battdeen.s3.ap-southeast-1.amazonaws.com/assets/index-DvcZcpA8.js"></script>
</body>
</html>`;
}

function getAssetUrl(file: string): string {
  const bucketUrl = `https://${process.env.ASSETS_BUCKET}.s3.ap-southeast-1.amazonaws.com`;
  
  // 如果有manifest，使用manifest中的路径
  if (manifest[file]) {
    return `${bucketUrl}/${manifest[file].file}`;
  }
  
  // 否则使用默认路径
  return `${bucketUrl}/${file}`;
}

export async function handler(
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> {
  try {
    // 渲染React组件
    const { html } = render();
    
    // 获取正确的资源URL
    let finalHtml = htmlTemplate;
    
    // 如果HTML模板中有占位符，替换为渲染内容
    if (finalHtml.includes('<!--ssr-outlet-->')) {
      finalHtml = finalHtml.replace('<!--ssr-outlet-->', html);
    } else {
      // 如果是构建后的HTML，直接替换root div的内容
      finalHtml = finalHtml.replace(
        /<div id="root"><\/div>/,
        `<div id="root">${html}</div>`
      );
    }
    
    // 确保资源URL指向正确的S3位置
    const bucketUrl = `https://${process.env.ASSETS_BUCKET}.s3.ap-southeast-1.amazonaws.com`;
    finalHtml = finalHtml.replace(/src="\//g, `src="${bucketUrl}/`);
    finalHtml = finalHtml.replace(/href="\//g, `href="${bucketUrl}/`);
    
    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache'
      },
      body: finalHtml
    };
  } catch (error) {
    console.error('SSR Error:', error);
    
    return {
      statusCode: 500,
      headers: {
        'Content-Type': 'text/html; charset=utf-8'
      },
      body: `
        <html>
          <body>
            <h1>服务器错误</h1>
            <p>SSR渲染失败: ${error}</p>
          </body>
        </html>
      `
    };
  }
}