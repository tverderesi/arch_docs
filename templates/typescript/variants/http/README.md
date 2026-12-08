# Optional HTTP boundary

Only use this when an application calls a remote HTTP API. A repository with
a working shared Fetch, Axios, or other client can keep that client. Do not
create a second transport per feature. Put configuration at composition time
and one typed service function per operation.

```ts
// lib/http/client.ts
import axios from "axios";

export function createHttpClient(baseURL: string) {
  return axios.create({ baseURL, timeout: 10_000 });
}
```

```ts
// features/reading_list/services/list-books.ts
import type { AxiosInstance } from "axios";
import { z } from "zod";
import { bookSchema } from "../entities/book.ts";

const endpoint = "/books";
const responseSchema = z.array(bookSchema);

export async function listBooks(http: AxiosInstance, signal: AbortSignal) {
  const response = await http.get<unknown>(endpoint, { signal });
  return responseSchema.parse(response.data);
}
```

Set the base URL from verified application configuration. Use a single
provider-aware session boundary to supply credentials and error mapping.
Do not log authentication headers or personal data. Pass cancellation
from the query hook. Unit-test the response boundary with an injected
transport; test actual authentication and persistence at the relevant
integration boundary.
