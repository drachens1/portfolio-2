<script>
  import ProjectComp from "#lib/components/ProjectComp.svelte";

  let projects = $derived([]);

</script>

<section class="welcome-section">
    <div class="center-stage">
        <div class="center-box">
            <h1>Tom Ponton</h1>
            <h3>Student</h3>
        </div>
    </div>
</section>
<section class="project-section">
{#each projects as project}
    <ProjectComp {project}></ProjectComp>
{/each}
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
