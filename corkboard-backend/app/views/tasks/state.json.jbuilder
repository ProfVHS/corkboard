json.backlog_tasks @backlog_tasks, partial: "tasks/task", as: :task if @backlog_tasks
json.board_tasks @board_tasks, partial: "tasks/task", as: :task if @board_tasks
json.release_id @release_id if @release_id
