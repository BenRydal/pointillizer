<script>
    import IconWarning from "~icons/material-symbols/warning-outline";
    import IconBugReport from "~icons/material-symbols/bug-report-outline";
</script>

<div class="min-h-screen flex flex-col items-center justify-center bg-base-200 px-4">
    <div class="card w-full max-w-md bg-base-100 shadow-xl">
        <div class="card-body items-center text-center">
            <div class="text-error mb-4">
                <IconWarning class="h-16 w-16" />
            </div>
            <h1 class="text-3xl font-bold mb-2">Something went wrong</h1>
            <p class="mb-6">We encountered an error while processing your request. You can help us fix this faster.</p>

            <div class="divider">Report this issue</div>

            <div class="space-y-4 w-full">
                <a
                    href="https://github.com/BenRydal/interaction-geography/issues/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="btn btn-block"
                >
                    <IconBugReport class="h-5 w-5 mr-2" />
                    Create a new issue on GitHub
                </a>

                <div class="text-sm text-base-content text-opacity-70">
                    <p>Please include:</p>
                    <ul class="list-disc list-inside text-left">
                        <li>What you were trying to do</li>
                        <li>Any error messages you saw</li>
                        <li>Steps to reproduce the issue</li>
                    </ul>
                </div>
            </div>

            <div class="mt-6">
                <a href="/" class="link link-hover text-base-content text-opacity-70"> ← Return to homepage </a>
            </div>
        </div>
    </div>
</div>
