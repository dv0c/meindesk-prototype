import { useState } from "react"
import { Button, ToolbarButton, PanelBody } from "@wordpress/components"
import { BlockControls, InspectorControls } from "@wordpress/block-editor"
import { crop } from "@wordpress/icons"
import { addFilter } from "@wordpress/hooks"
import { host } from "./registry"
import { Studio } from "./StudioDialog"
addFilter(
  "editor.BlockEdit",
  "meindesk/image-studio",
  (Edit) =>
    function ImageTools(props) {
      const [source, open] = useState("")
      const { attributes: a, isSelected, name, setAttributes } = props
      if (name !== "core/image") return <Edit {...props} />
      const launch = () => open(a.url)
      return (
        <>
          <Edit {...props} />
          {isSelected && a.url && (
            <>
              <BlockControls group="other">
                <ToolbarButton icon={crop} label="Image Studio" onClick={launch} />
              </BlockControls>
              <InspectorControls group="content">
                <PanelBody title="Image Studio">
                  <Button aria-label="Open Image Studio" variant="secondary" onClick={launch}>
                    Edit image
                  </Button>
                </PanelBody>
              </InspectorControls>
            </>
          )}
          {source && (
            <Studio
              url={source}
              replace={host.replacementFor?.(source)}
              close={() => open("")}
              apply={
                host.upload &&
                (async (file) => {
                  const asset = await host.upload(file)
                  setAttributes({
                    url: asset.url,
                    id: undefined,
                    width: undefined,
                    height: undefined,
                    aspectRatio: undefined,
                    scale: undefined,
                    sizeSlug: "full",
                    ...(a.href === source ? { href: asset.url } : {}),
                  })
                })
              }
            />
          )}
        </>
      )
    },
)
