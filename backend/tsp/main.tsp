import "@typespec/http";

using TypeSpec.Http;

@service(#{
  title: "Call Calendar API",
})
@route("/api")
namespace CallCalendar {
  model HealthStatus {
    status: string;
  }

  @route("/health")
  @get
  op health(): HealthStatus;

  /** Тип встречи — формат звонка, который Владелец предлагает Гостям. */
  model MeetingType {
    id: int32;
    title: string;
    description: string | null;
    durationMinutes: int32;
  }

  model CreateMeetingType {
    @minLength(1)
    @maxLength(100)
    title: string;

    @maxLength(500)
    description?: string;

    @minValue(5)
    @maxValue(540)
    durationMinutes: int32;
  }

  /** Единая модель ошибки: человекочитаемое сообщение. */
  @error
  model ValidationError {
    @statusCode statusCode: 422;
    message: string;
  }

  model MeetingTypeCreated {
    @statusCode statusCode: 201;
    ...MeetingType;
  }

  @route("/meeting-types")
  @post
  op createMeetingType(@body body: CreateMeetingType): MeetingTypeCreated | ValidationError;

  @route("/meeting-types")
  @get
  op listMeetingTypes(): MeetingType[];
}
