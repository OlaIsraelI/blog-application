// Simple endpoint tester using global fetch (Node 18+)
const API = "http://localhost:5000/api/v1";

const log = (label, result) => {
  console.log(`--- ${label} ---`);
  console.log(JSON.stringify(result, null, 2));
};

async function request(path, opts = {}) {
  const url = `${API}${path}`;
  const res = await fetch(url, opts).catch((err) => ({
    ok: false,
    error: String(err),
  }));
  if (!res || !res.ok) {
    let body = null;
    try {
      if (res && res.json) body = await res.json();
    } catch (e) {
      body = await (res.text ? res.text() : String(res));
    }
    return { ok: false, status: res ? res.status : null, body };
  }
  const data = await res.json();
  return { ok: true, status: res.status, body: data };
}

(async () => {
  console.log("Starting endpoint tests...");

  // 1. Register
  const testUser = {
    name: `TestUser${Date.now()}`,
    email: `test+${Date.now()}@example.com`,
    password: "password123",
  };

  const reg = await request("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(testUser),
  });
  log("register", reg);

  if (!reg.ok) return process.exit(1);

  const token = reg.body.token;

  // 2. Get current user
  const me = await request("/auth/me", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
  });
  log("me", me);

  // 3. Create a post
  const postPayload = { title: "Test Post", content: "Hello from test script" };
  const createPost = await request("/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(postPayload),
  });
  log("createPost", createPost);

  if (!createPost.ok) return process.exit(1);
  const postId = createPost.body.data.post
    ? createPost.body.data.post._id
    : createPost.body.data.postId || null;

  // 4. Get posts list
  const posts = await request("/posts", { method: "GET" });
  log("getPosts", posts);

  // 5. Get single post
  if (postId) {
    const single = await request(`/posts/${postId}`, { method: "GET" });
    log("getPost", single);

    // 6. Update post
    const update = await request(`/posts/${postId}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ title: "Updated Test Post" }),
    });
    log("updatePost", update);

    // 7. Add comment
    const addComment = await request(`/posts/${postId}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content: "Nice post!" }),
    });
    log("addComment", addComment);

    const commentId = addComment.ok
      ? addComment.body.data.comment
        ? addComment.body.data.comment._id
        : null
      : null;

    // 8. Get post comments
    const comments = await request(`/posts/${postId}/comments`, {
      method: "GET",
    });
    log("getPostComments", comments);

    // 9. Like comment
    if (commentId) {
      const like = await request(
        `/posts/${postId}/comments/${commentId}/like`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      log("likeComment", like);

      // 10. Delete comment
      const delComment = await request(
        `/posts/${postId}/comments/${commentId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      log("deleteComment", delComment);
    }

    // 11. Delete post
    const delPost = await request(`/posts/${postId}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    log("deletePost", delPost);
  }

  console.log("Endpoint tests complete.");
  process.exit(0);
})();
