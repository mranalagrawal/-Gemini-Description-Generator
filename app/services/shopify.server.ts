import { authenticate } from "~/shopify.server";

export async function searchProducts(
  request: Request,
  query: string,
  cursor?: string
) {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
    query SearchProducts($query: String!, $cursor: String) {
      products(first: 20, after: $cursor, query: $query) {
        edges {
          cursor
          node {
            id
            title
          }
        }
        pageInfo {
          hasNextPage
        }
      }
    }`,
    {
      variables: {
        query: query ? `title:*${query}*` : "",
        cursor,
      },
    }
  );

  const data = await response.json();

  return {
    products: data.data.products.edges.map((e: any) => ({
      id: e.node.id,
      title: e.node.title,
      cursor: e.cursor,
    })),
    hasNextPage: data.data.products.pageInfo.hasNextPage,
  };
}

export async function getProductById(request: Request, id: string) {
  const { admin } = await authenticate.admin(request);

  const response = await admin.graphql(
    `#graphql
    query GetProduct($id: ID!) {
      product(id: $id) {
        id
        title
        tags
        productType
        vendor
        metafields(first: 20) {
          edges {
            node {
              namespace
              key
              value
            }
          }
        }
      }
    }`,
    { variables: { id } }
  );

  const data = await response.json();
  return data?.data?.product ?? null;
}