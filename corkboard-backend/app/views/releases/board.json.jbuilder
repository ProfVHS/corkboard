grouped = @tasks.group_by(&:status)

json.columns do
  json.array!(Task.statuses.keys - ["backlog"]) do |status|
    json.id status

    json.tasks grouped.fetch(status, []) do |task|
      json.partial! "tasks/task", task: task


      json.user do
        if task.user
          json.extract!(task.user, :id, :username)
          json.avatar_url task.user.avatar_url
        else
          json.nil!
        end
      end
    end
  end
end
