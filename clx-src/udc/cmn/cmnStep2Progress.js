/************************************************
 * cmnStepProgress.js
 * Created at 2022. 1. 7. 오후 5:43:36.
 *
 * @author You Minsang
 ************************************************/

var maStepConts = [];

/**
 * UDC 컨트롤이 그리드의 뷰 모드에서 표시할 텍스트를 반환합니다.
 */
exports.getText = function() {
    // TODO: 그리드의 뷰 모드에서 표시할 텍스트를 반환하는 하는 코드를 작성해야 합니다.
    return "";
};

/*
 * 루트 컨테이너에서 before-draw 이벤트 발생 시 호출.
 * 그룹 컨텐츠가 그려지기 직전에 호출되는 이벤트 입니다. 내부 컨텐츠를 동적으로 구성하기위한 용도로만 사용됩니다.
 */
function onBodyBeforeDraw( /* cpr.events.CUIEvent */ e) {
    
    maStepConts = [];
    
    var vnWidth = Math.ceil(app.getHost().getActualRect().width);
     
    if (vnWidth == 0 || vnWidth == null) {
        var vnFirstWidth = app.getAppProperty("firstWidth");
        
        vnFirstWidth = vnFirstWidth != 0 ? vnFirstWidth : 0;
        vnWidth = vnFirstWidth;
    }
    
    var vsVals = app.getAppProperty("values");
    var vsDelimiter = app.getAppProperty("delimiter");
    var vsSubDelimiter = app.getAppProperty("subDelimiter");
    var vsStepNum = app.getAppProperty("step");
    var vnHorizontalAlign = app.getAppProperty("horizontalAlign");
    
    var vcGrpStep = app.lookup("grpStep");
    vcGrpStep.getLayout().horizontalAlign = vnHorizontalAlign;
    
    if (ValueUtil.isNull(vsVals)) return false;
    
    vcGrpStep.removeAllChildren(true);
    
    var vaStepItems = vsVals.split(vsDelimiter);
    var vaMainItems = [];
    var vaSubItems = [];
    
    vaStepItems.forEach(function(item) {
        
        var vnStrIdx = item.indexOf(vsSubDelimiter);
        if (vnStrIdx != -1) {
            vaMainItems.push(item.substring(0, vnStrIdx));
            vaSubItems.push(item.substr(vnStrIdx));
            
        } else {
            vaMainItems.push(item);
            vaSubItems.push("");
        }
    });
    
    // 아이템 Width 170px 고정정
//    var vnBoxWidth = vnWidth;
//    var vnItemWidth = vnBoxWidth / (vaStepItems.length);   
//    console.log(vnBoxWidth);
//    console.log(vaStepItems.length);
//    console.log(vnItemWidth);
//    if (vnItemWidth > 200) {
//        vnItemWidth = 200;
//    } else if (vnItemWidth < 170) {
//        vnItemWidth = 170;
//    }
    
    var vnItemWidth = 170;
    
    for (var idx = 1; idx < vaStepItems.length + 1; idx++) {
        
        var vsClsNm, vsClsNode;
        
        if (idx < vsStepNum) {
            vsClsNm = "checked";
        } else if (idx == vsStepNum) {
            vsClsNm = "active";
        } else {
            vsClsNm = "no-checked";
        }
        
        if (idx == 1) {
            vsClsNode = "firstBox";
        } else if (idx == vaStepItems.length) {
            vsClsNode = "lastBox";
        } else {
            vsClsNode = "";
        }
        
        createStepItem(idx, vaMainItems[idx - 1], vaSubItems[idx - 1], vsClsNm, vsClsNode, vnItemWidth);
        
    }
}

/**
 * stepItem 생성
 * @param {Number} pnIdx 아이템 인덱스
 * @param {String} psVal value
 * @param {String} psClsNm className
 * @param {String} psClsNode classNode
 * @param {Number} pnItemWidth Item Width
 */
function createStepItem(pnIdx, psVal, psSubVal, psClsNm, psClsNode, pnItemWidth) {
    
    var vnWidth = Math.ceil(app.getHostAppInstance().getActualRect().width);
    var vcGrpStep = app.lookup("grpStep");
    
    // container
    var voItemContainer = new cpr.controls.Container("itemCont" + pnIdx);
    voItemContainer.style.setClasses(["stepBody"]);
    voItemContainer.style.css({
        "width": "100%",
        "top": "0px",
        "height": "100%",
        "left": "0px"
    });
    
    voItemContainer.style.addClass(psClsNm);
    voItemContainer.style.addClass(psClsNode);
    
    // Layout
    var xYLayout_1 = new cpr.controls.layouts.XYLayout();
    voItemContainer.setLayout(xYLayout_1);
    
    // UI Configuration
    var group_1 = new cpr.controls.Container("grpRoot" + pnIdx);
    group_1.style.setClasses(["outputBack"]);
    group_1.style.css("cursor", "pointer");
    
    // Layout
    var xYLayout_2 = new cpr.controls.layouts.XYLayout();
    group_1.setLayout(xYLayout_2);
    (function(container) {
        var group_2 = new cpr.controls.Container("grpFlow" + pnIdx);
        // Layout
        var flowLayout_1 = new cpr.controls.layouts.FlowLayout();
        flowLayout_1.scrollable = false;
        flowLayout_1.horizontalSpacing = 0;
        flowLayout_1.verticalSpacing = 0;
        flowLayout_1.horizontalAlign = "center";
        group_2.setLayout(flowLayout_1);
        
        (function(container) {
            var output_1 = new cpr.controls.Output("optMain" + pnIdx);
            output_1.style.setClasses(["title"]);
            output_1.value = psVal;
            container.addChild(output_1, {
                "autoSize": "width",
                "width": "50px",
                "height": "45px"
            });
            var output_2 = new cpr.controls.Output("optSub" + pnIdx);
            output_2.value = psSubVal;
            output_2.style.setClasses(["count"]);
            
            container.addChild(output_2, {
                "autoSize": "width",
                "width": "30px",
                "height": "45px"
            });
        })(group_2);
        container.addChild(group_2, {
            "top": "0px",
            "right": "0px",
            "bottom": "0px",
            "left": "0px"
        });
    })(group_1);
    voItemContainer.addChild(group_1, {
        "right": "0px",
        "left": "0px",
        "bottom": "0px",
        "top": "0px"
    });
    
    group_1.addEventListener("click", function(e) {
        
        var event = new cpr.events.CAppEvent("stepItem-click");
        event.userData = {
            "stepIndex": pnIdx,
            "stepValue": psVal,
            "stepSubValue": psSubVal
        }
        
        app.dispatchEvent(event);
    });
    
    maStepConts.push({
        "stepIndex": pnIdx,
        "stepValue": psVal,
        "stepSubValue": psSubVal
    });
    
    vcGrpStep.addChild(voItemContainer, {
        width: pnItemWidth + "px",
        height: "45px"
    });
    
    // 마지막노드전에 화살표추가
    if (psClsNode != "lastBox") {
        var vcOptArrow = new cpr.controls.Output();
        vcOptArrow.style.addClass("next-arrow");
        
        vcGrpStep.addChild(vcOptArrow, {
            width: "20px",
            height: "45px"
        });
    }
}

/**
 * step 정보를 반환합니다.
 * @param {Number} pnStep step
 * @return {Object} step 정보(Object, key : stepIndex, stepValue, stepSubValue);
 */
function getStepInfo(pnStep) {
    
    return maStepConts[pnStep - 1];
}
exports.getStepInfo = getStepInfo;

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "step") {
        app.getContainer().redraw();
    }
}