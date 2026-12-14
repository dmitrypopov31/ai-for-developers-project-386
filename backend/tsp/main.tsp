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
}
