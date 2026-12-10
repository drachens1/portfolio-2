<script>
  import MiniProjectsDisplayer from "#lib/components/MiniProjectsDisplayer.svelte";
  import ProjectComp from "#lib/components/ProjectComp.svelte";
  import { projectStore } from "#lib/stores/projectStore.svelte.ts";

    let projects = $derived(projectStore.projects);
</script>

<section class="welcome-section">
    <MiniProjectsDisplayer />
    <div class="center-stage">
        <div class="center-box">
            <h1>Tom Ponton</h1>
            <h3>Student</h3>
        </div>
    </div>
</section>
<section class="project-section">
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>
<p>aa</p>

</section>
