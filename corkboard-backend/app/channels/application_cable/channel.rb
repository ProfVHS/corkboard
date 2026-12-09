module ApplicationCable
  class Channel < ActionCable::Channel::Base
    private

    def ability
      @ability ||= Ability.new(current_user)
    end
  end
end