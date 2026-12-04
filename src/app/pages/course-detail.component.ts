import { Component, computed, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { toSignal } from "@angular/core/rxjs-interop";
import { map } from "rxjs";
import { findCourse } from "../data/courses";
import { courseDetails } from "../data/course-details";

@Component({
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./course-detail.component.html",
  styleUrl: "./course-detail.component.css",
})
export class CourseDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly id = toSignal(
    this.route.paramMap.pipe(map((p) => p.get("id") || "")),
    { initialValue: "" },
  );

  readonly course = computed(() => findCourse(this.id()));
  readonly info = computed(() => courseDetails[this.id()]);
  readonly saleLink = computed(() => ["/portal", "nova-venda"]);
  readonly isTest = computed(() => !!this.course()?.offers.length);
}
