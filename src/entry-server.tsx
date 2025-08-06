import React from 'react';
import { renderToString } from 'react-dom/server';
import { APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import App from './components/App';
import fs from 'fs';
import path from 'path';

export function render() {
  const html = renderToString(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  
  return { html };
}

// Lambda处理器
export async function handler(
  event: APIGatewayProxyEvent
): Promise<APIGatewayProxyResult> {
  try {
    // 渲染React组件
    const { html } = render();
    
    // 读取构建后的HTML模板
    let htmlTemplate = '';
    
    try {
      const htmlPath = path.join(process.cwd(), 'dist/client/index.html');
      if (fs.existsSync(htmlPath)) {
        htmlTemplate = fs.readFileSync(htmlPath, 'utf-8');
      }
    } catch (error) {
      console.error('Failed to read HTML template:', error);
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
</body>
</html>`;
    }
    
    // 替换HTML中的root div内容
    let finalHtml = htmlTemplate;
    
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