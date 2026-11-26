# Test Plan

## Test objective
Verify request creation, validation, retrieval, updates, summary metrics, and error handling.

## Included automated tests
| ID | Test | Expected result |
|---|---|---|
| TC-01 | Call health endpoint | HTTP 200 and status `ok` |
| TC-02 | Submit valid request | HTTP 201; default status is Submitted |
| TC-03 | List requests | HTTP 200 and created request appears |
| TC-04 | Update status and assignee | Updated values are returned |
| TC-05 | Read nonexistent request | HTTP 404 |
| TC-06 | Read dashboard summary | HTTP 200 and count fields are present |

## Suggested manual tests
1. Submit with a missing title; browser validation should prevent submission.
2. Submit an invalid email; browser/API validation should reject it.
3. Search for a known title and confirm unrelated rows disappear.
4. Filter by Submitted and then Resolved.
5. Change a request status and confirm the dashboard refreshes.
6. Export the visible rows to CSV and inspect the downloaded file.
7. Resize the browser to mobile width and confirm navigation and table scrolling work.
8. Stop the backend and confirm the interface reports that the API is disconnected.

## Execution
From `backend/`, activate the virtual environment, install `requirements.txt`, then run `pytest`.
