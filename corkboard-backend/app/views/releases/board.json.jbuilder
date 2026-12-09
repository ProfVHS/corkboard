grouped = @tasks.group_by(&:status)

json.columns do
  json.array!(Task.statuses.keys - ["backlog"]) do |status|
    json.id status

    json.tasks grouped.fetch(status, []) do |task|
      json.partial! "tasks/task", task: task

      json.users task.users do |user|
        json.extract!(user, :id, :username, :color)
        json.avatar_url user.avatar_url
      end
    end
  end
end
