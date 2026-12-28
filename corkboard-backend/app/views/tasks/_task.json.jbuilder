json.extract! task, :id, :name, :code_name, :status, :priority, :position, :start_date, :due_date, :release_id, :workspace_id

json.tags task.tag_ids

json.blocked_by task.blocked_by do |blocked|
  json.extract! blocked, :id, :code_name, :code_number, :created_at, :name, :position, :priority, :release_id, :status, :updated_at, :workspace_id, :start_date, :due_date
end

json.users task.users do |user|
  json.extract! user, :id, :username, :color, :avatar_url
end

if task.reviewer
  json.reviewer do
    json.extract! task.reviewer, :id, :username, :color, :avatar_url
  end
else
  json.reviewer nil
end