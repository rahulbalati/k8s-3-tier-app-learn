const AWS = require("aws-sdk");

const dynamodb = new AWS.DynamoDB({
  region: process.env.AWS_REGION,
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  endpoint: process.env.DYNAMODB_ENDPOINT
});

const params = {
  TableName: process.env.TABLE_NAME,
  AttributeDefinitions: [
    { AttributeName: "id", AttributeType: "S" }
  ],
  KeySchema: [
    { AttributeName: "id", KeyType: "HASH" }
  ],
  BillingMode: "PAY_PER_REQUEST"
};

dynamodb.createTable(params, (err) => {
  if (err) {
    if (err.code === "ResourceInUseException") {
      console.log("Table already exists");
    } else {
      console.error(err);
    }
  } else {
    console.log("Table created");
  }
});
