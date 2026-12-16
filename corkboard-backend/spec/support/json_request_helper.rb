module JsonRequestHelper
  %i[get post patch put delete].each do |verb|
    define_method(verb) do |path, **options|
      if contains_upload?(options[:params])
        options[:headers] = (options[:headers] || {}).merge("Accept" => "application/json")
      else
        options[:as] ||= :json
      end
      super(path, **options)
    end
  end

  private

  def contains_upload?(value)
    case value
    when Rack::Test::UploadedFile, ActionDispatch::Http::UploadedFile then true
    when Hash then value.values.any? { |v| contains_upload?(v) }
    when Array then value.any? { |v| contains_upload?(v) }
    else false
    end
  end
end

RSpec.configure do |config|
  config.include JsonRequestHelper, type: :request
end
