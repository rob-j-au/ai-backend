    # Why pipelines?

Pipelines are designed to streamline operations that follow similar steps in a structured manner. Each of the steps are reusable functions that can be used in different operations. For eg.

1. Pipeline for Operation-1 could involve steps-A, B and C
2. Pipeline for Operation-2 could involve steps-A, C, D and E.

Each step is individually developed and Unit tested. The Pipeline code is also individually developed and unit tested.
While testing Pipeline for Operation-1 and Operation-2, the only unit testing required would be to see if all the steps are executed.

## Benefits:

1. Since the operations follow a common mechanism, the code is more stable and chances of defects in this part are reduced.
2. Reduces the effort is repeating UTs for common code.

# How to use pipelines to run an operation?

1. Define the steps required to run the operation. Each step is called a `pipe`.
2. Implement functions/methods for each `pipe` in `codeflow_utils.ts`. The methods must take inputs: `type` and `IRequestContext`. `type` is the entity type like dataset, model etc. (Note: Ensure to throw appropriate `CustomError` with proper `responseCodes` in case of exceptions)
   `IRequestContext` contains the union of attributes needed by the `pipe` methods. If a new `pipe` (say **step-X**) is added that needs a new attribute. Add the attribute in the `IRequestContext` and populate the attribute before executing the pipeline or during one of the `pipe` methods that are executed prior to **step-X** in the pipeline. Note: Update the IEntity alias with new Entities like IDataset, IContext, etc.
3. Create a pipeline by updating the `const pipelines` in `pipelines.ts` file.
4. The pipeline contains a list of `pipes` and `outputParameter` of the respective `pipe`. (Note: `outputParameter` name should match an attribute in `IRequestContext` that must be updated.)

# How does pipeline execute?

1. The class `EntityCodeFlow` in `codeflow.ts` is responsible to execute the pipelines.
2. The `constructor` sets the `FlowType`. `FlowType` is the _Key_ in the `const pipelines` in `pipelines.ts` file, against which a particular pipeline is defined for a given operation.
3. The method `transition` in `EntityCodeFlow` first identifies the pipeline based on the `FlowType`.
4. It then iterates through each step (called `pipe`) and executes the `pipe` method.
5. It identifies the attribute in the `IRequestContext` corresponding to the `outputParameter`. (Note: Attribute name and outputParameter name must be same)
6. The output of the pipe is then populated in the `IRequestContext` object against the appropriate attribute identified in step-5.
7. In case of exception in any of the pipes/steps, the exception is propagated to the caller of the `transition` method.

# How to execute a pipeline?

1. Create a new EntityCodeFlow instance like

   ```javascript
   const codeFlow = new EntityCodeFlow(FlowType.CREATE);
   ```

   Note: Replace `FlowType.CREATE` with the respective Key from `const pipelines`.

2. Call the `transition` method on `EntityCodeFlow` instance created in step-1.

   ```javascript
   await codeFlow.transition(Entities.DATASETS, ctx);
   ```

   Note: Replace the `Entities.DATASETS` with the appropriate `type`.

3. Surround the above code in try-catch block

   ### Example code block

   ```javascript
       async createDataset(ctx: IRequestContext): Promise<void> {
           try {
               const codeFlow = new EntityCodeFlow(FlowType.CREATE)
               await codeFlow.transition(Entities.DATASETS, ctx)
           }
           catch (e) {
               logger.error(`DatasetService#createDataset :: DBError: ${e.message}`)
               throw new CustomError(e.message, responseCodes.E_DB_001);
           }
       }
   ```
