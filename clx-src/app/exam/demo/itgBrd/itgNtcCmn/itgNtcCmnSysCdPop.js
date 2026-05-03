/************************************************
 * @파일명 : createBoardCmnCdPop.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 6. 16. 오후 5:58:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var msCtgrybSeCd = null
var maInitValues = [];
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 */
function doList() {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (maInitValues.length > 0) {
                var vcGrdList = app.lookup("grdList");
                
                maInitValues.forEach(function(val) {
                    var voFindRow = vcGrdList.dataSet.findFirstRow("UNT_TASKWK_SE_CD == '" + val +"'");
                    
                    if(voFindRow){
                        vcGrdList.setCheckRowIndex(voFindRow.getIndex(), true);
                    }                    
                });
                
                maInitValues = [];               
            }
        }
    });
}

/**
 * returnValue를 전달하고 팝업을 닫습니다.
 * @param {Number} pnSeltIdx 선택한 로우 인덱스
 */
function returnClose(pnSeltIdx) {
    
    var vcGrdList = app.lookup("grdList");
    var vaCheckIdxs = vcGrdList.getCheckRowIndices();
    
    var vaInstNms = [];
    var vaInstCds = [];
    
    vaCheckIdxs.forEach(function(idx) {
        var vsInstNm = vcGrdList.dataSet.getValue(idx, "UNT_TASKWK_SE_NM");
        var vsInstCd = vcGrdList.dataSet.getValue(idx, "UNT_TASKWK_SE_CD");
        
        vaInstNms.push(vsInstNm);
        vaInstCds.push(vsInstCd);
    });
    
    var returnValue = {
        UNT_TASKWK_SE_NMS: vaInstNms,
        UNT_TASKWK_SE_CDS: vaInstCds,
        CTGRYB_SE_CD : app.lookup("CmbCtgrySeCd").value,
        CTGRYB_SE_NM : app.lookup("CmbCtgrySeCd").getSelection()[0].label
    }
    
    app.close(returnValue);
    
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var initValue = app.getHostProperty("initValue");
    
    var vsBbscttTypeSeCd = initValue["BBSCTT_TYPE_SE_CD"];
    msCtgrybSeCd = initValue["UNITY_BBSCTT_CTGRYB_SE_CD"];
    maInitValues = initValue["VALUES"];
    
    util.DataMap.setValue(app, "dmParam", "strBbscttTypeSeCd", vsBbscttTypeSeCd);
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            var vcCmbCtgrySeCd = app.lookup("CmbCtgrySeCd");
            if (!ValueUtil.isNull(msCtgrybSeCd)) {
                vcCmbCtgrySeCd.selectItemByValue(msCtgrybSeCd);
            } else {
                vcCmbCtgrySeCd.selectItem(0);
            }
            
            var vsCtgrybSeCd = vcCmbCtgrySeCd.value;
            
            util.DataMap.setValue(app, "dmParam", "strBbscttCtgrybSeCd", vsCtgrybSeCd);
            
            doList();
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbCtgrySeCdSelectionChange(e) {
    var cmbCtgrySeCd = e.control;
    
    var vsCtgrybSeCd = cmbCtgrySeCd.value;
    
    util.DataMap.setValue(app, "dmParam", "strBbscttCtgrybSeCd", vsCtgrybSeCd);
    
    doList();
}

/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    returnClose();
}

/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var btn2 = e.control;
    
    app.close();
}