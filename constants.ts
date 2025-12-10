export const CODE_SNIPPETS = {
  insert: `1. Node* insert(Node* root, int value) {
2.     if (root == NULL) {
3.         return new Node(value);
4.     }
5.     if (value < root->value) {
6.         root->left = insert(root->left, value);
7.     } else if (value > root->value) {
8.         root->right = insert(root->right, value);
9.     }
10.    return root;
11. }`,
  search: `1. bool search(Node* root, int value) {
2.     if (root == NULL) {
3.         return false;
4.     }
5.     if (root->value == value) {
6.         return true;
7.     }
8.     if (value < root->value) {
9.         return search(root->left, value);
10.    } else {
11.        return search(root->right, value);
12.    }
13. }`,
  delete: `1. Node* deleteNode(Node* root, int value) {
2.     if (root == NULL) return root;
3. 
4.     if (value < root->value)
5.         root->left = deleteNode(root->left, value);
6.     else if (value > root->value)
7.         root->right = deleteNode(root->right, value);
8.     else {
9.         if (root->left == NULL) {
10.            Node* temp = root->right;
11.            free(root);
12.            return temp;
13.        } else if (root->right == NULL) {
14.            Node* temp = root->left;
15.            free(root);
16.            return temp;
17.        }
18.        Node* temp = minValueNode(root->right);
19.        root->value = temp->value;
20.        root->right = deleteNode(root->right, temp->value);
21.    }
22.    return root;
23. }`,
  isFull: `1. bool isFullTree(Node* root) {
2.     if (root == NULL)
3.         return true;
4.     if (root->left == NULL && root->right == NULL)
5.         return true;
6.     if (root->left && root->right)
7.         return isFullTree(root->left) && isFullTree(root->right);
8.     return false;
9. }`,
  isComplete: `1. bool isCompleteTree(Node* root) {
2.     if (root == NULL) return true;
3.     queue<Node*> q;
4.     q.push(root);
5.     bool flag = false;
6.     while(!q.empty()){
7.         Node* temp = q.front();
8.         q.pop();
9.         if(temp->left){
10.            if(flag == true) return false;
11.            q.push(temp->left);
12.        } else flag = true;
13.        if(temp->right){
14.            if(flag == true) return false;
15.            q.push(temp->right);
16.        } else flag = true;
17.    }
18.    return true;
19. }`,
  height: `1. int height(Node* root) {
2.     if (root == NULL) {
3.         return -1; // Height of an empty tree
4.     }
5.     int leftHeight = height(root->left);
6.     int rightHeight = height(root->right);
7.     return max(leftHeight, rightHeight) + 1;
8. }`,
  dfs: `1. void DFS(Node* root) {
2.    if (root == NULL) return;
3.    
4.    cout << root->value << " "; // Process node
5.    
6.    DFS(root->left); // Recurse left
7.    DFS(root->right); // Recurse right
8. }`,
  inorder: `1. void inorder(Node* root) {
2.     if (root == NULL) return;
3.     inorder(root->left);
4.     cout << root->value << " ";
5.     inorder(root->right);
6. }`,
  preorder: `1. void preorder(Node* root) {
2.     if (root == NULL) return;
3.     cout << root->value << " ";
4.     preorder(root->left);
5.     preorder(root->right);
6. }`,
  postorder: `1. void postorder(Node* root) {
2.     if (root == NULL) return;
3.     postorder(root->left);
4.     postorder(root->right);
5.     cout << root->value << " ";
6. }`,
};