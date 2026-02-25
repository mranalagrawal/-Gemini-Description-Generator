import {
  Page,
  Card,
  Select,
  TextField,
  Button,
  BlockStack,
  InlineStack,
  Text,
  Banner,
  Spinner,
  Divider,
} from "@shopify/polaris";
import { json, type LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "react-router";
import { authenticate } from "~/shopify.server";
import { useState } from "react";

/* ---------------- LOADER ---------------- */

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(`
    query GetProducts {
      products(first: 50) {
        edges {
          node {
            id
            title
          }
        }
      }
    }
  `);

  const data = await response.json();

  return json({
    products: data.data.products.edges.map((edge: any) => ({
      label: edge.node.title,
      value: edge.node.id,
    })),
  });
};

/* ---------------- COMPONENT ---------------- */

export default function Index() {
  const { products } = useLoaderData<typeof loader>();

  const [selectedProduct, setSelectedProduct] = useState("");
  const [content, setContent] = useState("");
  const [generatedText, setGeneratedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [productLink, setProductLink] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const cleanMarkdownCodeBlock = (text: string) => {
    return text
      .replace(/```[a-zA-Z]*\n?/g, "")
      .replace(/```/g, "")
      .trim();
  };
  /* ---------------- GENERATE ---------------- */

  const handleGenerate = async () => {
    setError("");
    setSuccess("");

    if (!selectedProduct || !content) {
      setError("All required fields must be filled.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct,
          content,
       
        }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.message || "Something went wrong.");
      } else {
        setGeneratedText(cleanMarkdownCodeBlock(data.description));
      }
    } catch (err) {
      setError("Failed to generate description.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- SAVE ---------------- */

  const handleSave = async () => {
    setError("");
    setSuccess("");

    try {
      setSaving(true);

      const response = await fetch("/api/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct,
          bodyHtml: generatedText,
        }),
      });

      const data = await response.json();

      if (!data.success) {
        setError(data.message || "Failed to update product.");
      } else {
        setSuccess("Updated successfully.");
        setProductLink(data.productLink);
      }
    } catch (err) {
      setError("Save failed.");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <Page title="Gemini Description Generator">
      <BlockStack gap="500">
        {error && (
          <Banner tone="critical">
            <Text as="h5">{error}</Text>
          </Banner>
        )}

        {success && (
          <Banner tone="success">
            <Text as="h5">{success}</Text>
            {productLink && (
              <Text as="p">
                <a href={productLink} target="_blank" rel="noopener noreferrer">
                  View Product
                </a>
              </Text>
            )}
          </Banner>
        )}

        <Card>
          <BlockStack gap="400">
            <Text as="h2" variant="headingMd">
              Generate SEO-Optimized Product Description
            </Text>
            <Divider />

            <Select
              label="Select Product"
              options={[{ label: "Select a product", value: "" }, ...products]}
              value={selectedProduct}
              onChange={setSelectedProduct}
            />

            <TextField
              label="content / Key Features"
              multiline={3}
              value={content}
              onChange={setContent}
              autoComplete="off"
              placeholder="Example: Professional, persuasive, eco-friendly..."
            />

            {loading ? (
              <InlineStack align="center">
                <Spinner accessibilityLabel="Generating" size="small" />
              </InlineStack>
            ) : (
              <InlineStack gap="300">
                <Button
                  variant="primary"
                  onClick={handleGenerate}
                  loading={loading}
                >
                  Generate Description
                </Button>
              </InlineStack>
            )}
          </BlockStack>
        </Card>

        {generatedText && (
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                Preview
              </Text>
              <Divider />

              <div
                style={{
                  background: "#f6f6f7",
                  padding: "16px",
                  borderRadius: "8px",
                }}
                dangerouslySetInnerHTML={{ __html: generatedText }}
              />

              <InlineStack gap="300">
                <Button variant="primary" onClick={handleSave} loading={saving}>
                  Save to Shopify
                </Button>
              </InlineStack>
            </BlockStack>
          </Card>
        )}
      </BlockStack>
    </Page>
  );
}
