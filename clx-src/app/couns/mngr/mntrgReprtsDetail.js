/************************************************
 * @파일명 : mntrgReprtsDetail2.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 6. 오전 10:33:10
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var oMntrngNo = "";
var oWrtrId = "";
var oCrtYmd = "";
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 업데이트 서브미션 호출
 */
function doUpdate() {
    
    util.Msg.confirm(app, "업무보고 내용을 업데이트 하겠습니까?", null, function() {
        // 강제 업데이트 여부 설정
        app.lookup("dmSearch").setValue("FORCE_UPD_YN", "Y");
               
        // 업데이트 서브미션 호출
        util.Submit.send(app, "subMntrgReprtsUpdate", function(pbSuccess){
            if(pbSuccess){
                // 강제 업데이트 여부 해체
                app.lookup("dmSearch").setValue("FORCE_UPD_YN", "N");
                
                var subUpdate = app.lookup("subMntrgReprtsUpdate");
                var resultYn = subUpdate.getMetadata("RESULT_OK");
                var resultMsg = "";
                if (resultYn == "N") {
                    resultMsg = subUpdate.getMetadata("RESULT_MSG");
                    util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                        
                    });
                } else {
                    // 조회 서브미션 호출
                    util.Submit.send(app, "subOnload", function(pbSuccess) {
                        if (pbSuccess) {
                            util.Msg.notify(app, "INF-M001");
                            
                            setDetailInfo("READ");
                        }
                    });
                }
            }
        });
    });
}

/**
 * 업무보고서 상세 팝업 호출
 * 
 * @param {String} title                팝업 제목
 * @param {String} psGridId     그리드 ID 
 */
function showTaskwkReprtsDetailPopup(title, psGridId) {
    
    var voRowData = util.Grid.getDataRow(app, psGridId).getRowData();
    var param = {
        selectedRowData: voRowData,
        reqViewType: "mntrgReprtDetail",
    }
    
    // 등록된 업무보고서만 호출
    var indexSn = voRowData["TASKWK_REPRTS_INDEX_SN"];
    if (!ValueUtil.isNull(indexSn)) {
        console.log("showTaskwkReprtsDetailPopup :: indexSn=", indexSn);
        util.Dialog.open(app, "app/couns/taskwksprt/taskwkandatdmng/taskwkReprtsDetail", title, 940, 760, function(/* cpr.events.CUIEvent */ e){
            /**@type cpr.controls.Dialog */
            var dialog = e.control;
            var returnValue = dialog.returnValue;
            
            if (!ValueUtil.isNull(returnValue)) {
                console.log("returnValue : ", returnValue);
                var eventType = returnValue.type;
                if (ValueUtil.isNull(eventType)) return;
                
                if (eventType == "reload") {
                    //doList();
                }
            }
        }, param);
    }
}

/**
 * 상세정보 설정
 * 
 * @param {"READ" | "UPDATE"} psType CRUD Type
 */
function setDetailInfo(psType) {
    var dataSet = app.lookup("dsMntrgReprtsDtl");
    var dsCyberDscsnList = app.lookup("dsCyberDscsnList");
    var dsCyberOutrcList = app.lookup("dsCyberOutrcList");
    var dsMblaDscsnList = app.lookup("dsMblaDscsnList");
    
    if (psType == "READ") {
        
        /**
         * 그리드 내용 변환
         * 
         * @param {cpr.data.DataRow} poRow          데이터 로우
         * @param {Number}           pnIdx          로우 인덱스
         * @param {cpr.data.DataSet} targetDataSet  대상 데이터셋
         */
        function fn_changeGridCn(poRow, pnIdx, targetDataSet) {
            var chttOpenHrCn = poRow["CHTT_OPEN_HR_CN"];
            if (chttOpenHrCn.trim().indexOf("지각") != -1) {
                // TODO: 지각 아이콘 표시필요!
                chttOpenHrCn = chttOpenHrCn.replace("(지각)", "");
                console.log(chttOpenHrCn);
            } else if (chttOpenHrCn.trim().indexOf("휴가") != -1) {
                // 퇴근시간 내용 삭제
                targetDataSet.setValue(pnIdx, "LVFFC_DT", "-");
            }
        }
        
        // 사이버상담 데이터 셋 가공 처리
        dsCyberDscsnList.getRowDataRanged().forEach(function(row, idx) {
            fn_changeGridCn(row, idx, dsCyberDscsnList);
        });
        
        // 사이버아웃리치 데이터 셋 가공 처리
        dsCyberOutrcList.getRowDataRanged().forEach(function(row, idx) {
            fn_changeGridCn(row, idx, dsCyberOutrcList);
        });
    } else {
        // INFO (2022.12.15) : 수정 모드는 현재 기획상 빠져있음
    }
    
    // UI 갱신 처리
    util.Control.redraw(app, "grpData");
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e){
    var btnList = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 1);       
    }
}

/*
 * 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    
    var vcGrd1 = app.lookup("grdCyberDscsn");
     
     if(vcGrd1.visible){
         btn1.style.removeClass("btn-expand-search-box");
         btn1.style.addClass("btn-collapse-search-box");
         vcGrd1.visible = false;
     } else {
         btn1.style.removeClass("btn-collapse-search-box");
         btn1.style.addClass("btn-expand-search-box");        
         vcGrd1.visible = true;
     }
    
}

/*
 * 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    var vcGrd2 = app.lookup("grdCyberOutrc");
    
    if(vcGrd2.visible){
        btn2.style.removeClass("btn-expand-search-box");
        btn2.style.addClass("btn-collapse-search-box");
        vcGrd2.visible = false;
    } else {
        btn2.style.removeClass("btn-collapse-search-box");
        btn2.style.addClass("btn-expand-search-box");
        vcGrd2.visible = true;
    }
}

/*
 * 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    
    var vcGrd3 = app.lookup("grdMblaDscsn");
    
    if(vcGrd3.visible){
        btn3.style.removeClass("btn-expand-search-box");
        btn3.style.addClass("btn-collapse-search-box");
        vcGrd3.visible = false;
    } else {
        btn3.style.removeClass("btn-expand-search-box");
        btn3.style.addClass("btn-collapse-search-box");
        vcGrd3.visible = true;
    }
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 수정버튼
 */
function onBtnReviseClick(e){
    var btnRevise = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 3);       
    }
}

/**
 * 목록에서 전달한 데이터를 가져와 화면을 구성합니다.
 * @param {Object} poInfo 데이터 정보
 */
function setMasterData(poDataInfo) {
    
    console.log("setMasterData 시작 :::::::::::::::: ");
        
    // 신규 데이터 삽입
    var voRowData = {
        WRTR_ID: poDataInfo["WRTR_ID"]
        ,MNTRNG_NO: poDataInfo["MNTRNG_NO"]
        ,CRT_YMD: poDataInfo["CRT_YMD"]
    }
    
    oMntrngNo = voRowData.MNTRNG_NO;
    oWrtrId = voRowData.WRTR_ID;  
    oCrtYmd = voRowData.CRT_YMD;  
    
    
    console.log("상세시작 :::::::::::::::: ");
    console.log("voRowData MNTRNG_NO시작 :::::::::::::::: " + oMntrngNo);
    console.log("voRowData WRTR_ID 시작 :::::::::::::::: " + oWrtrId);
    console.log("voRowData CRT_YMD 시작 :::::::::::::::: " + oCrtYmd);
    
    var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("MNTRNG_NO", oMntrngNo); // 모니터링번호
        dmSearch.setValue("WRTR_ID", oWrtrId);     // 작성자아이디
        dmSearch.setValue("CRT_YMD", oCrtYmd);     // 생성일자        
    
    // 조회 서브미션 호출
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
            
            setDetailInfo("READ");
        }
    });
}
exports.setMasterData = setMasterData;

/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 삭제버튼
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    console.log("삭제시작 :::::::::::::::: ");
    
    util.Msg.confirm(app, "CRM-M002", null, function() {       
//        util.DataSet.deleteRow(app, "dsEvfoMngInfoList", oRow);
        
        // 삭제 서브미션 호출
        util.Submit.send(app, "subMntrgReprtsDelete", function(pbSuccess){
            if(pbSuccess){
//                doList("save");
//                onBtnCloseClick();

                var subDelete = app.lookup("subMntrgReprtsDelete");
                var resultYn = subDelete.getMetadata("RESULT_OK");
                var resultMsg = "";
                if (resultYn == "N") {
                    resultMsg = subDelete.getMetadata("RESULT_MSG");
                } else {
                    resultMsg = "삭제되었습니다.";
                }
                
                var voHostApp = app.getHostAppInstance();
                util.Msg.alert(app, resultMsg, null, function(){
                    // MDI 목록화면 전환
                    voHostApp.hasAppMethod("selectMdiItem")
                    voHostApp.callAppMethod("selectMdiItem", 1);
                });
                
            }
        });
        
    });
    
}

/*
 * "업데이트" 버튼(btnDataUpd)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 업데이트 버튼
 */
function onBtnDataUpdClick(e){
    var btnDataUpd = e.control;
    
    doUpdate(); 
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdCyberDscsnRowDblclick(e){
    var grdCyberDscsn = e.control;
 
    showTaskwkReprtsDetailPopup("업무 보고서 상세", "grdCyberDscsn");   
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdCyberOutrcRowDblclick(e){
    var grdCyberOutrc = e.control;
    
    showTaskwkReprtsDetailPopup("업무 보고서 상세", "grdCyberOutrc");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdMblaDscsnRowDblclick(e){
    var grdMblaDscsn = e.control;
    
    showTaskwkReprtsDetailPopup("업무 보고서 상세", "grdMblaDscsn");
}
