import { json, type ActionFunctionArgs } from "@remix-run/node";
import { generateDescription } from "~/services/gemini.server";
import { getProductById } from "~/services/shopify.server";
import { handleError } from "~/utils/error.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  try {
    const body = await request.json();

    if (!body.productId || !body.content) {
      throw new Error("Product and Content are required.");
    }

    const product = await getProductById(request, body.productId);

    if (!product) {
      throw new Error("Product not found.");
    }

    const metafields =
      product.metafields?.edges?.map((edge: any) => ({
        namespace: edge.node.namespace,
        key: edge.node.key,
        value: edge.node.value,
      })) || [];

    // 🔥 LOG 1: Metadata fetched
    console.log("==== METADATA FETCHED ====");
    console.log(JSON.stringify({ title: product.title, metafields }, null, 2));

    const description = await generateDescription(
      {
        title: product.title,
        tags: product.tags,
        productType: product.productType,
        vendor: product.vendor,
        metafields,
      },
      {
        content: body.content,
      }
    );

    return json({ success: true, description });

  } catch (error) {
    const handled = handleError(error);
    return json(
      { success: false, message: handled.message },
      { status: handled.status }
    );
  }
};