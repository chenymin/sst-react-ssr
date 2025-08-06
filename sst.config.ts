export default $config({
  app(input) {
    return {
      name: "my-ssr-app",
      removal: input?.stage === "production" ? "retain" : "remove",
      home: "aws",
      providers: {
        aws: {
          region: "ap-southeast-1",
        },
      },
    };
  },
  async run() {
    // 构建客户端和服务端资源
    const bucket = new sst.aws.Bucket("MyAssets");
    
    // Lambda 函数处理 SSR
    const api = new sst.aws.Function("MySSRFunction", {
      handler: "src/lambda.handler",
      url: true,
      environment: {
        BUCKET_NAME: bucket.name,
      },
    });

    return {
      api: api.url,
      bucket: bucket.name,
    };
  },
});