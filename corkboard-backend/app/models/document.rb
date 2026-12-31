# == Schema Information
#
# Table name: documents
#
#  id           :uuid             not null, primary key
#  content      :jsonb
#  name         :string           not null
#  position     :integer          default(0), not null
#  yjs_state    :binary
#  created_at   :datetime         not null
#  updated_at   :datetime         not null
#  owner_id     :uuid             not null
#  parent_id    :uuid
#  task_id      :uuid
#  workspace_id :uuid             not null
#
# Indexes
#
#  index_documents_on_parent_id                                (parent_id)
#  index_documents_on_workspace_id_and_parent_id_and_position  (workspace_id,parent_id,position)
#
# Foreign Keys
#
#  fk_rails_...  (owner_id => users.id) ON DELETE => cascade
#  fk_rails_...  (parent_id => documents.id) ON DELETE => nullify
#  fk_rails_...  (task_id => tasks.id) ON DELETE => nullify
#  fk_rails_...  (workspace_id => workspaces.id) ON DELETE => cascade
#


class Document < ApplicationRecord
  belongs_to :owner, class_name: "User"
  belongs_to :task, optional: true
  belongs_to :parent, class_name: "Document", optional: true
  has_many :children, -> { order(:position, :created_at) },
           class_name: "Document", foreign_key: :parent_id, dependent: :destroy

  scope :not_task_documents, -> { where(task_id: nil) }
  scope :ordered, -> { order(:position, :created_at) }

  validate :parent_must_be_valid, if: :parent_id_changed?

  def as_broadcast
    {
      id: id,
      name: name,
      parent_id: parent_id,
      position: position,
      owner: {
        id: owner.id,
        username: owner.username,
        color: owner.color,
        avatar_url: owner.avatar_url
      },
      updated_at: updated_at
    }
  end

  def self.state_for(workspace_id)
    not_task_documents
      .where(workspace_id: workspace_id)
      .includes(owner: { avatar_attachment: :blob })
      .ordered
      .map(&:as_broadcast)
  end

  private

  def parent_must_be_valid
    return if parent.nil?

    if parent.workspace_id != workspace_id
      return
    end

    node = parent
    while node
      if node.id == id
        break
      end
      node = node.parent
    end
  end
end
