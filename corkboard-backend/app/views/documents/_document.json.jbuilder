json.extract! document, :id, :name, :content, :workspace_id, :parent_id, :position, :created_at, :updated_at

json.owner do
  json.extract! document.owner, :id, :username, :color
  json.avatar_url document.owner.avatar_url
end