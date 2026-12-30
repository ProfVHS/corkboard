class DocumentsController < ApplicationController
  before_action :authenticate_user!, except: [:ydoc, :update_ydoc]
  load_and_authorize_resource only: [:update, :destroy]

  def index
    authorize! :index, Document.new(workspace_id: params[:workspace_id])
    @documents = Document.not_task_documents
                         .where(workspace_id: params[:workspace_id])
                         .includes(owner: { avatar_attachment: :blob })
                         .ordered
  end

  def show
    @document = Document.find_by!(task_id: params[:task_id])
    authorize! :read, @document
  end

  def create
    workspace_id = params[:workspace_id]
    authorize! :create, Document.new(workspace_id: workspace_id)

    siblings = Document.not_task_documents.where(workspace_id: workspace_id, parent_id: params[:parent_id])

    @document = Document.create!(
      name: "Untitled",
      owner_id: current_user.id,
      workspace_id: workspace_id,
      parent_id: params[:parent_id],
      position: (siblings.maximum(:position) || -1) + 1
    )

    WorkspaceBroadcaster.broadcast(workspace_id, "create_document", document: @document.as_broadcast)
    render :show
  end

  def update
    @document.update!(document_params)

    WorkspaceBroadcaster.broadcast(@document.workspace_id, "update_document", document: @document.as_broadcast)

    render :show
  end

  def destroy
    WorkspaceBroadcaster.broadcast(@document.workspace_id, "delete_document", document: @document.as_broadcast)
    @document.destroy!
    render :show
  end

  def ydoc
    verify_internal_token!
    return if performed?

    document = Document.find(params[:id])

    if document.yjs_state.present?
      send_data document.yjs_state, type: "application/octet-stream"
    else
      head :no_content
    end
  end

  def update_ydoc
    verify_internal_token!
    return if performed?

    request.body.rewind
    body = request.body.read&.force_encoding("BINARY")

    document = Document.find(params[:id])
    document.update!(yjs_state: body)
    head :ok
  end

  def move
    @document = Document.not_task_documents.find(params[:id])
    authorize! :update, @document

    changed = []

    Document.transaction do
      # blokada, żeby dwa przeniesienia naraz nie zrobiły pętli
      Workspace.lock.find(@document.workspace_id)
      @document.reload
      @document.update!(parent_id: params[:parent_id].presence)

      siblings = Document.not_task_documents
                         .where(workspace_id: @document.workspace_id, parent_id: @document.parent_id)
                         .where.not(id: @document.id)
                         .ordered.to_a

      index = params[:position].to_i.clamp(0, siblings.size)
      siblings.insert(index, @document)

      siblings.each_with_index do |doc, i|
        next if doc.position == i && doc != @document

        doc.update_columns(position: i)
        changed << doc
      end
    end

    changed.each do |doc|
      WorkspaceBroadcaster.broadcast(doc.workspace_id, "update_document", document: doc.as_broadcast)
    end

    render :show
  end

  private

  ALLOWED_PARAMS = [:name, content: {}]

  def document_params
    params.permit(ALLOWED_PARAMS)
  end

  def verify_internal_token!
    unless request.headers['X-Internal-Token'] == Rails.configuration.hocuspocus_secret
      head :unauthorized
    end
  end
end
