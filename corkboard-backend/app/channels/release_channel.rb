class ReleaseChannel < ApplicationCable::Channel
  def subscribed
    release = Release.find_by(id: params[:release_id])

    if release && ability.can?(:read, release)
      stream_from "release_#{release.id}"
    else
      reject
    end
  end
end
