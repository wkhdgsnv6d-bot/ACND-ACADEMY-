CREATE TABLE `answers` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`attempt_id` integer NOT NULL,
	`question_id` integer NOT NULL,
	`response` text,
	`is_correct` integer,
	`score` real DEFAULT 0 NOT NULL,
	`max_score` real DEFAULT 1 NOT NULL,
	`feedback` text DEFAULT '' NOT NULL,
	`graded_by` text DEFAULT 'auto' NOT NULL,
	`answered_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`attempt_id`) REFERENCES `quiz_attempts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`question_id`) REFERENCES `questions`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `answers_attempt_idx` ON `answers` (`attempt_id`);--> statement-breakpoint
CREATE TABLE `app_config` (
	`key` text PRIMARY KEY NOT NULL,
	`value` text,
	`label` text DEFAULT '' NOT NULL,
	`group` text DEFAULT 'general' NOT NULL,
	`unit` text DEFAULT '' NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `certification_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`certification_id` integer NOT NULL,
	`gate` text NOT NULL,
	`status` text DEFAULT 'attempted' NOT NULL,
	`score` real DEFAULT 0 NOT NULL,
	`evidence` text DEFAULT '[]',
	`notes` text DEFAULT '' NOT NULL,
	`decided_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`certification_id`) REFERENCES `certifications`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `cert_attempt_idx` ON `certification_attempts` (`user_id`,`certification_id`);--> statement-breakpoint
CREATE TABLE `certifications` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`term_id` integer,
	`summary` text DEFAULT '' NOT NULL,
	`gates` text DEFAULT '[]',
	`module_slugs` text DEFAULT '[]',
	`skill_slugs` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`term_id`) REFERENCES `terms`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `certifications_slug_unique` ON `certifications` (`slug`);--> statement-breakpoint
CREATE TABLE `client_projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`client_name` text NOT NULL,
	`industry` text DEFAULT '' NOT NULL,
	`services` text DEFAULT '[]',
	`package_slug` text DEFAULT '' NOT NULL,
	`stage` text DEFAULT 'scoped' NOT NULL,
	`setup_fee` real DEFAULT 0 NOT NULL,
	`monthly` real DEFAULT 0 NOT NULL,
	`estimated_hours` real DEFAULT 0 NOT NULL,
	`actual_hours` real DEFAULT 0 NOT NULL,
	`software_cost_monthly` real DEFAULT 0 NOT NULL,
	`is_first_paying_client` integer DEFAULT false NOT NULL,
	`started_at` integer,
	`launched_at` integer,
	`notes` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `clients_user_idx` ON `client_projects` (`user_id`);--> statement-breakpoint
CREATE TABLE `flashcards` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`lesson_id` integer,
	`topic_id` integer,
	`front` text NOT NULL,
	`back` text NOT NULL,
	`hint` text DEFAULT '' NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `flashcards_slug_unique` ON `flashcards` (`slug`);--> statement-breakpoint
CREATE INDEX `flashcards_lesson_idx` ON `flashcards` (`lesson_id`);--> statement-breakpoint
CREATE TABLE `gates` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`term_id` integer,
	`description` text DEFAULT '' NOT NULL,
	`unlocks` text DEFAULT '' NOT NULL,
	`requirements` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`term_id`) REFERENCES `terms`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `gates_slug_unique` ON `gates` (`slug`);--> statement-breakpoint
CREATE TABLE `lab_submissions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`lab_id` integer NOT NULL,
	`status` text DEFAULT 'in-progress' NOT NULL,
	`evidence` text DEFAULT '[]',
	`reflection` text DEFAULT '' NOT NULL,
	`what_broke` text DEFAULT '' NOT NULL,
	`how_i_fixed_it` text DEFAULT '' NOT NULL,
	`self_score` real,
	`verified_score` real,
	`feedback` text DEFAULT '' NOT NULL,
	`submitted_at` integer,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lab_id`) REFERENCES `labs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lab_submission_uniq` ON `lab_submissions` (`user_id`,`lab_id`);--> statement-breakpoint
CREATE TABLE `labs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`module_id` integer,
	`title` text NOT NULL,
	`kind` text DEFAULT 'build' NOT NULL,
	`dimension` text DEFAULT 'practical' NOT NULL,
	`difficulty` integer DEFAULT 2 NOT NULL,
	`estimated_minutes` integer DEFAULT 60 NOT NULL,
	`brief` text DEFAULT '' NOT NULL,
	`steps` text DEFAULT '[]',
	`deliverables` text DEFAULT '[]',
	`evidence_types` text DEFAULT '[]',
	`break_scenarios` text DEFAULT '[]',
	`success_criteria` text DEFAULT '[]',
	`tool_slugs` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `labs_slug_unique` ON `labs` (`slug`);--> statement-breakpoint
CREATE INDEX `labs_module_idx` ON `labs` (`module_id`);--> statement-breakpoint
CREATE TABLE `lesson_progress` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`lesson_id` integer NOT NULL,
	`status` text DEFAULT 'not-started' NOT NULL,
	`seconds_spent` integer DEFAULT 0 NOT NULL,
	`knowledge_check_score` real,
	`started_at` integer,
	`completed_at` integer,
	`practised_at` integer,
	`notes` text DEFAULT '' NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lesson_progress_uniq` ON `lesson_progress` (`user_id`,`lesson_id`);--> statement-breakpoint
CREATE TABLE `lesson_topics` (
	`lesson_id` integer NOT NULL,
	`topic_id` integer NOT NULL,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lesson_topic_uniq` ON `lesson_topics` (`lesson_id`,`topic_id`);--> statement-breakpoint
CREATE TABLE `lessons` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`module_id` integer NOT NULL,
	`slug` text NOT NULL,
	`number` integer NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`estimated_minutes` integer DEFAULT 25 NOT NULL,
	`objectives` text DEFAULT '[]',
	`blocks` text DEFAULT '[]',
	`key_terms` text DEFAULT '[]',
	`ascend_example` text DEFAULT '' NOT NULL,
	`worked_example` text DEFAULT '' NOT NULL,
	`common_mistakes` text DEFAULT '[]',
	`practical_exercise` text DEFAULT '' NOT NULL,
	`summary_text` text DEFAULT '' NOT NULL,
	`further_study` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `lessons_slug_unique` ON `lessons` (`slug`);--> statement-breakpoint
CREATE INDEX `lessons_module_idx` ON `lessons` (`module_id`);--> statement-breakpoint
CREATE TABLE `market_interviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`business` text NOT NULL,
	`industry` text DEFAULT '' NOT NULL,
	`contact_role` text DEFAULT '' NOT NULL,
	`problems` text DEFAULT '' NOT NULL,
	`current_system` text DEFAULT '' NOT NULL,
	`bottlenecks` text DEFAULT '' NOT NULL,
	`potential_solution` text DEFAULT '' NOT NULL,
	`objections` text DEFAULT '' NOT NULL,
	`cost_of_problem` text DEFAULT '' NOT NULL,
	`willingness_to_pay` text DEFAULT 'none' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`tags` text DEFAULT '[]',
	`interviewed_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `interviews_user_idx` ON `market_interviews` (`user_id`,`interviewed_at`);--> statement-breakpoint
CREATE TABLE `mastery_scores` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`topic_id` integer,
	`skill_id` integer,
	`dimension` text NOT NULL,
	`score` real DEFAULT 0 NOT NULL,
	`samples` integer DEFAULT 0 NOT NULL,
	`last_evidence_at` integer,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `mastery_topic_uniq` ON `mastery_scores` (`user_id`,`topic_id`,`dimension`);--> statement-breakpoint
CREATE UNIQUE INDEX `mastery_skill_uniq` ON `mastery_scores` (`user_id`,`skill_id`,`dimension`);--> statement-breakpoint
CREATE TABLE `modules` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`term_id` integer NOT NULL,
	`slug` text NOT NULL,
	`number` integer NOT NULL,
	`title` text NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`outcome` text DEFAULT '' NOT NULL,
	`track` text DEFAULT 'core' NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`term_id`) REFERENCES `terms`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `modules_slug_unique` ON `modules` (`slug`);--> statement-breakpoint
CREATE INDEX `modules_term_idx` ON `modules` (`term_id`);--> statement-breakpoint
CREATE TABLE `portfolio_items` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`title` text NOT NULL,
	`kind` text DEFAULT 'build' NOT NULL,
	`summary` text DEFAULT '' NOT NULL,
	`body` text DEFAULT '' NOT NULL,
	`url` text,
	`repo_url` text,
	`source_type` text DEFAULT 'manual' NOT NULL,
	`source_id` integer,
	`outcome_metrics` text DEFAULT '' NOT NULL,
	`tags` text DEFAULT '[]',
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `portfolio_user_idx` ON `portfolio_items` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `pricing_packages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`positioning` text DEFAULT '' NOT NULL,
	`setup_fee` real DEFAULT 0 NOT NULL,
	`monthly_fee` real DEFAULT 0 NOT NULL,
	`delivery_hours` real DEFAULT 0 NOT NULL,
	`monthly_support_hours` real DEFAULT 0 NOT NULL,
	`software_cost_monthly` real DEFAULT 0 NOT NULL,
	`contractor_cost_per_hour` real DEFAULT 0 NOT NULL,
	`inclusions` text DEFAULT '[]',
	`exclusions` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `pricing_packages_slug_unique` ON `pricing_packages` (`slug`);--> statement-breakpoint
CREATE TABLE `project_evidence` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`project_id` integer NOT NULL,
	`stage` text DEFAULT '' NOT NULL,
	`kind` text DEFAULT 'notes' NOT NULL,
	`title` text NOT NULL,
	`url` text,
	`body` text DEFAULT '' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`project_id`) REFERENCES `projects`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `project_evidence_idx` ON `project_evidence` (`user_id`,`project_id`);--> statement-breakpoint
CREATE TABLE `projects` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`term_id` integer,
	`title` text NOT NULL,
	`kind` text DEFAULT 'capstone' NOT NULL,
	`brief` text DEFAULT '' NOT NULL,
	`requirements` text DEFAULT '[]',
	`stages` text DEFAULT '[]',
	`rubric` text DEFAULT '[]',
	`failure_injections` text DEFAULT '[]',
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`term_id`) REFERENCES `terms`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `projects_slug_unique` ON `projects` (`slug`);--> statement-breakpoint
CREATE TABLE `questions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`lesson_id` integer,
	`module_id` integer,
	`topic_id` integer,
	`type` text NOT NULL,
	`dimension` text DEFAULT 'knowledge' NOT NULL,
	`difficulty` integer DEFAULT 2 NOT NULL,
	`prompt` text NOT NULL,
	`context` text DEFAULT '' NOT NULL,
	`options` text DEFAULT '[]',
	`correct` text,
	`tolerance` real,
	`unit` text DEFAULT '' NOT NULL,
	`rubric` text DEFAULT '[]',
	`explanation` text DEFAULT '' NOT NULL,
	`is_knowledge_check` integer DEFAULT false NOT NULL,
	`tags` text DEFAULT '[]',
	`edited_by_user` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`module_id`) REFERENCES `modules`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `questions_slug_unique` ON `questions` (`slug`);--> statement-breakpoint
CREATE INDEX `questions_lesson_idx` ON `questions` (`lesson_id`);--> statement-breakpoint
CREATE INDEX `questions_topic_idx` ON `questions` (`topic_id`);--> statement-breakpoint
CREATE TABLE `quiz_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`scope` text DEFAULT 'lesson' NOT NULL,
	`scope_id` integer,
	`scope_label` text DEFAULT '' NOT NULL,
	`mode` text DEFAULT 'practice' NOT NULL,
	`question_ids` text DEFAULT '[]',
	`score` real DEFAULT 0 NOT NULL,
	`total` real DEFAULT 0 NOT NULL,
	`started_at` integer DEFAULT (unixepoch()) NOT NULL,
	`completed_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `quiz_attempts_user_idx` ON `quiz_attempts` (`user_id`,`started_at`);--> statement-breakpoint
CREATE TABLE `review_schedule` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`card_type` text NOT NULL,
	`card_id` integer NOT NULL,
	`topic_id` integer,
	`stage` integer DEFAULT 0 NOT NULL,
	`interval_days` real DEFAULT 0 NOT NULL,
	`ease` real DEFAULT 2.5 NOT NULL,
	`due_at` integer NOT NULL,
	`reps` integer DEFAULT 0 NOT NULL,
	`lapses` integer DEFAULT 0 NOT NULL,
	`last_grade` text,
	`last_reviewed_at` integer,
	`suspended` integer DEFAULT false NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `review_card_uniq` ON `review_schedule` (`user_id`,`card_type`,`card_id`);--> statement-breakpoint
CREATE INDEX `review_due_idx` ON `review_schedule` (`user_id`,`due_at`);--> statement-breakpoint
CREATE TABLE `sales_activities` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`prospect` text NOT NULL,
	`type` text DEFAULT 'cold-email' NOT NULL,
	`channel` text DEFAULT '' NOT NULL,
	`outcome` text DEFAULT 'pending' NOT NULL,
	`stage` text DEFAULT 'prospect' NOT NULL,
	`value_setup` real DEFAULT 0 NOT NULL,
	`value_monthly` real DEFAULT 0 NOT NULL,
	`next_step` text DEFAULT '' NOT NULL,
	`next_step_at` integer,
	`notes` text DEFAULT '' NOT NULL,
	`occurred_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sales_user_idx` ON `sales_activities` (`user_id`,`occurred_at`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` integer NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`expires_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sessions_user_idx` ON `sessions` (`user_id`);--> statement-breakpoint
CREATE TABLE `simulator_attempts` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`scenario_id` integer NOT NULL,
	`decision` text NOT NULL,
	`reasoning` text NOT NULL,
	`score` real DEFAULT 0 NOT NULL,
	`principle_hits` text DEFAULT '[]',
	`principle_misses` text DEFAULT '[]',
	`traps_triggered` text DEFAULT '[]',
	`feedback` text DEFAULT '' NOT NULL,
	`graded_by` text DEFAULT 'heuristic' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`scenario_id`) REFERENCES `simulator_scenarios`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `sim_attempt_idx` ON `simulator_attempts` (`user_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `simulator_scenarios` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`category` text DEFAULT 'client' NOT NULL,
	`dimension` text DEFAULT 'operations' NOT NULL,
	`difficulty` integer DEFAULT 2 NOT NULL,
	`term_number` integer DEFAULT 1 NOT NULL,
	`situation` text NOT NULL,
	`question` text DEFAULT 'What do you do, and why?' NOT NULL,
	`principles` text DEFAULT '[]',
	`strong_answer_points` text DEFAULT '[]',
	`traps` text DEFAULT '[]',
	`follow_up` text DEFAULT '' NOT NULL,
	`debrief` text DEFAULT '' NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `simulator_scenarios_slug_unique` ON `simulator_scenarios` (`slug`);--> statement-breakpoint
CREATE TABLE `skill_edges` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`from_skill_id` integer NOT NULL,
	`to_skill_id` integer NOT NULL,
	`label` text DEFAULT 'contributes to' NOT NULL,
	`weight` real DEFAULT 1 NOT NULL,
	FOREIGN KEY (`from_skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`to_skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skill_edge_uniq` ON `skill_edges` (`from_skill_id`,`to_skill_id`);--> statement-breakpoint
CREATE TABLE `skills` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`category` text DEFAULT 'technical' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skills_slug_unique` ON `skills` (`slug`);--> statement-breakpoint
CREATE TABLE `software_lessons` (
	`tool_id` integer NOT NULL,
	`lesson_id` integer NOT NULL,
	FOREIGN KEY (`tool_id`) REFERENCES `software_tools`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`lesson_id`) REFERENCES `lessons`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `software_lesson_uniq` ON `software_lessons` (`tool_id`,`lesson_id`);--> statement-breakpoint
CREATE TABLE `software_skills` (
	`tool_id` integer NOT NULL,
	`skill_id` integer NOT NULL,
	FOREIGN KEY (`tool_id`) REFERENCES `software_tools`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `software_skill_uniq` ON `software_skills` (`tool_id`,`skill_id`);--> statement-breakpoint
CREATE TABLE `software_tools` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`tier` text DEFAULT 'LEARN' NOT NULL,
	`category` text DEFAULT 'general' NOT NULL,
	`tagline` text DEFAULT '' NOT NULL,
	`why_ascend_uses` text DEFAULT '' NOT NULL,
	`what_to_learn` text DEFAULT '[]',
	`underlying_concepts` text DEFAULT '[]',
	`common_problems` text DEFAULT '[]',
	`integrations` text DEFAULT '[]',
	`alternatives` text DEFAULT '[]',
	`cost_notes` text DEFAULT '' NOT NULL,
	`lock_in_notes` text DEFAULT '' NOT NULL,
	`docs_url` text,
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `software_tools_slug_unique` ON `software_tools` (`slug`);--> statement-breakpoint
CREATE TABLE `stack_reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`tool_id` integer NOT NULL,
	`reviewed_at` integer DEFAULT (unixepoch()) NOT NULL,
	`still_best` text DEFAULT 'yes' NOT NULL,
	`pricing_changed` text DEFAULT '' NOT NULL,
	`functionality_changed` text DEFAULT '' NOT NULL,
	`better_alternative` text DEFAULT '' NOT NULL,
	`reliability_concerns` text DEFAULT '' NOT NULL,
	`vendor_dependency_risk` text DEFAULT '' NOT NULL,
	`decision` text DEFAULT 'keep' NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	`next_review_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tool_id`) REFERENCES `software_tools`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `study_sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`kind` text DEFAULT 'lesson' NOT NULL,
	`ref_type` text,
	`ref_id` integer,
	`seconds` integer DEFAULT 0 NOT NULL,
	`started_at` integer DEFAULT (unixepoch()) NOT NULL,
	`ended_at` integer,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `study_sessions_user_idx` ON `study_sessions` (`user_id`,`started_at`);--> statement-breakpoint
CREATE TABLE `terms` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`number` integer NOT NULL,
	`title` text NOT NULL,
	`subtitle` text DEFAULT '' NOT NULL,
	`outcome` text DEFAULT '' NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`is_optional` integer DEFAULT false NOT NULL,
	`unlock_triggers` text DEFAULT '[]',
	`award` text DEFAULT '' NOT NULL,
	`order_index` integer DEFAULT 0 NOT NULL,
	`edited_by_user` integer DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `terms_slug_unique` ON `terms` (`slug`);--> statement-breakpoint
CREATE TABLE `topic_skills` (
	`topic_id` integer NOT NULL,
	`skill_id` integer NOT NULL,
	FOREIGN KEY (`topic_id`) REFERENCES `topics`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`skill_id`) REFERENCES `skills`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `topic_skill_uniq` ON `topic_skills` (`topic_id`,`skill_id`);--> statement-breakpoint
CREATE TABLE `topics` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `topics_slug_unique` ON `topics` (`slug`);--> statement-breakpoint
CREATE TABLE `tutor_messages` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`thread_id` integer NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`thread_id`) REFERENCES `tutor_threads`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tutor_messages_thread_idx` ON `tutor_messages` (`thread_id`,`created_at`);--> statement-breakpoint
CREATE TABLE `tutor_threads` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`title` text DEFAULT 'New conversation' NOT NULL,
	`mode` text DEFAULT 'tutor' NOT NULL,
	`context_type` text,
	`context_id` integer,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `tutor_threads_user_idx` ON `tutor_threads` (`user_id`,`updated_at`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`email` text NOT NULL,
	`name` text NOT NULL,
	`password_hash` text NOT NULL,
	`role` text DEFAULT 'owner' NOT NULL,
	`timezone` text DEFAULT 'Australia/Brisbane' NOT NULL,
	`daily_goal_minutes` integer DEFAULT 60 NOT NULL,
	`theme` text DEFAULT 'system' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_unique` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `weekly_reviews` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`user_id` integer NOT NULL,
	`week_start` integer NOT NULL,
	`stats` text DEFAULT '{}',
	`strengths` text DEFAULT '[]',
	`weaknesses` text DEFAULT '[]',
	`priorities` text DEFAULT '[]',
	`notes` text DEFAULT '' NOT NULL,
	`created_at` integer DEFAULT (unixepoch()) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `weekly_review_uniq` ON `weekly_reviews` (`user_id`,`week_start`);