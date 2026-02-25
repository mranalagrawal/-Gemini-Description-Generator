import { json, type ActionFunctionArgs } from "@remix-run/node";
import { authenticate } from "~/shopify.server";
import { handleError } from "~/utils/error.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const { admin, session } = await authenticate.admin(request);
    const body = await request.json();

    if (!body.productId || !body.bodyHtml) {
      throw new Error("Missing product data.");
    }

    const response = await admin.graphql(
      `#graphql
      mutation UpdateProduct($input: ProductInput!) {
        productUpdate(input: $input) {
          product {
            id
          }
          userErrors {
            message
          }
        }
      }`,
      {
        variables: {
          input: {
            id: body.productId,
            descriptionHtml: body.bodyHtml,
          },
        },
      }
    );

    const data = await response.json();

    const errors = data?.data?.productUpdate?.userErrors;

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    // 🔥 LOG 2: Comparison
    console.log("==== DESCRIPTION UPDATED ====");
    console.log("Product ID:", body.productId);
    console.log("New Description:", body.bodyHtml);

    const productId = body.productId.split("/").pop();

    const productLink = `https://${session.shop}/admin/products/${productId}`;

    return json({ success: true, productLink });

  } catch (error) {
    const handled = handleError(error);
    return json(
      { success: false, message: handled.message },
      { status: handled.status }
    );
  }
};