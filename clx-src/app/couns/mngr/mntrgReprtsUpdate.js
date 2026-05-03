/************************************************
 * @파일명 : mntrgReprtsUpdate.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 7. 11. 오전 10:24:28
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
			if(psStatus == "save"){
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			}else{
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grpData")) return false;
    
//    console.log("doSave MNTRNG_NO시작 :::::::::::::::: " + oMntrngNo);
//    console.log("doSave WRTR_ID 시작 :::::::::::::::: " + oWrtrId);
//    console.log("doSave CRT_YMD 시작 :::::::::::::::: " + oCrtYmd);
    
//    var dmDetail = app.lookup("dmDetail");    
//        dmDetail.setValue("MNTRNG_NO", oMntrngNo); // 모니터링번호
//        dmDetail.setValue("WRTR_ID", oWrtrId);     // 작성자아이디
//        dmDetail.setValue("CRT_YMD", oCrtYmd);     // 생성일자      
    
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subMntrngReprtsUpdate", function(pbSuccess){
        if(pbSuccess){
            var subSave = app.lookup("subMntrngReprtsUpdate");
            var resultYn = subSave.getMetadata("RESULT_OK");
            var resultMsg = "";
            if (resultYn == "N") {
                resultMsg = subSave.getMetadata("RESULT_MSG");
                util.Msg.alert(app, resultMsg ? resultMsg : "ERR-SRV", null, function() {
                    
                });
            } else {
                //resultMsg = "수정되었습니다.";
                var hostApp = app.getHostAppInstance();
                if (hostApp.hasAppMethod("selectMdiItem")) {
                    hostApp.callAppMethod("selectMdiItem", 2);       
                }
                
                util.Msg.notify(app, "INF-M000", "저장 되었습니다.");
            }
            
        }
    });
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


///*
// * 루트 컨테이너에서 load 이벤트 발생 시 호출.
// * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
// */
//function onBodyLoad(/* cpr.events.CEvent */ e){
//	
//	console.log("수정 시작 :::::::::::::::: ");
//	
////	// 화면 구성시 필요한 데이터 조회
////	util.Submit.send(app, "subOnload", function(pbSuccess){
////		if(pbSuccess){
////			
////		}
////	});
//	
//}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdId", "CRM")) {
		return false;
	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var hostApp = app.getHostAppInstance();
    
    if (hostApp.hasAppMethod("selectMdiItem")) {
        hostApp.callAppMethod("selectMdiItem", 2);       
    }
}

/**
 * 목록에서 전달한 데이터를 가져와 화면을 구성합니다.
 * @param {Object} poInfo 데이터 정보
 */
function setMasterDataUpdate(poDataInfo) {
    
    console.log("setMasterData 수정시작 9999999999999:::::::::::::::: ");
        
    // 신규 데이터 삽입
    var voRowData = {
        WRTR_ID: poDataInfo["WRTR_ID"]
        ,MNTRNG_NO: poDataInfo["MNTRNG_NO"]
        ,CRT_YMD: poDataInfo["CRT_YMD"]
    }
    
    console.log("수정시작 :::::::::::::::: ");
    console.log("voRowData MNTRNG_NO시작 :::::::::::::::: " + oMntrngNo);
    console.log("voRowData WRTR_ID 시작 :::::::::::::::: " + oWrtrId);
    console.log("voRowData CRT_YMD 시작 :::::::::::::::: " + oCrtYmd);
    
    oMntrngNo = voRowData.MNTRNG_NO;
    oWrtrId = voRowData.WRTR_ID;  
    oCrtYmd = voRowData.CRT_YMD;    
    
    var dmSearch = app.lookup("dmSearch");    
        dmSearch.setValue("MNTRNG_NO", oMntrngNo); // 모니터링번호
        dmSearch.setValue("WRTR_ID", oWrtrId);     // 작성자아이디
        dmSearch.setValue("CRT_YMD", oCrtYmd);     // 생성일자        
        
    // 조회 서브미션 호출
    util.Submit.send(app, "subMntrngReprtsOnload", function(pbSuccess){
        if(pbSuccess){
            
            setCrisisLinkGroup();
            util.Control.redraw(app, "grpData");
            
        }
    });   
          
}
exports.setMasterDataUpdate = setMasterDataUpdate;

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 * 저장버튼
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dsMntrgReprtsDtl = app.lookup("dsMntrgReprtsDtl");
    var _IsModified = dsMntrgReprtsDtl.isModified();
    console.log("_IsModified ::: " + _IsModified);
    
    if (_IsModified) {
        util.Msg.confirm(app, "CRM-M001", null, function(){
            // 저장 하시겠습니까?
            doSave();       // 상세저장
        }, null, "저장확인");
    } else {
        util.Msg.alert(app, "INF-M006");
    }
}

/*
 * 조회된 데이터 셋을 기반으로 동적으로 컨트롤 생성 function
 */
function setCrisisLinkGroup() {
    
    var vsCrisisLinkList = app.lookup("dsCrisisLinkBbsctt");
    var vcGrpCrisisLink = app.lookup("grpCrisisLink");
    
    // 그룹 하위 컨트롤 전부 삭제
    vcGrpCrisisLink.removeAllChildren();
    
    var getRows = vsCrisisLinkList.getRowCount();
    console.log("조회된 건수 : " + getRows);
    
    // 조회된 데이터 건수가 '0'인 경우 
    if(getRows == 0) {
        
        var vcOptName = new cpr.controls.Output();
        vcOptName.value = "조회된 위기 및 연계 내역이 없습니다.";
        
        vcGrpCrisisLink.addChild(vcOptName, {
            "autoSize" : "width"
        });
           
        
    } else {
        
        vsCrisisLinkList.getRowDataRanged().forEach(function(item, idx){
            
            var initValue = {
                bbscttNo : item.BBSCTT_ESNTAL_NO,
                bbscttCd : item.BBSCTT_TYPE_SE_CD  
            };
            
            var boardType = "";
            
            switch (item.BBSCTT_TYPE_SE_CD) {
                case "01" :
                    boardType = "[솔로봇게시판]";
                    break;
                
                case "02" :
                    boardType = "[솔로봇채팅(답변)]";
                    break;
                    
                case "05" :
                    boardType = "[비밀게시판]";
                    break;
                    
                case "06" :
                    boardType = "[비밀게시판]";
                    break;
                    
                case "07" :
                    boardType = "[비밀게시판]";
                    break;
                    
                case "24" :
                    boardType = "[채팅]";
                    break;
                    
                case "31" :
                    boardType = "[네이버게시판]";
                    break;
                    
                case "91" :
                    boardType = "[모바일]";
                    break;
            }
           
            var vcGrpForm = new cpr.controls.Container("grpCrisis");
            var voFormLayout = new cpr.controls.layouts.FormLayout();
            voFormLayout.scrollable = false;
            voFormLayout.horizontalSpacing = "5px";
            voFormLayout.verticalSpacing = "0px";
            voFormLayout.setColumns(["50px", "40px"]);
            voFormLayout.setColumnAutoSizing(0, true);
            voFormLayout.setColumnAutoSizing(1, false);
            voFormLayout.setRows(["25px"]);
            vcGrpForm.setLayout(voFormLayout);
            
            (function(container) {
                
                var crisisIdx = item.INDEX_SN;
                
                var vcOptCrisis = new cpr.controls.Output("optCrisis");
                vcOptCrisis.value = crisisIdx;
                vcOptCrisis.style.css("text-align", "center");
                
                container.addChild(vcOptCrisis, {
                    "rowIndex" : 0,
                    "colIndex" : 0
                });
                
                var vcBtnOpenCrisis = new cpr.controls.Button("btnOpenCrisis");
                vcBtnOpenCrisis.value = "보기";
                vcBtnOpenCrisis.style.addClass("btn-title");
                
                vcBtnOpenCrisis.addEventListener("click", function(e){
                    
                    util.Dialog.open(app, "app/couns/constt/bbscrs/bbscrsIndvDetail", "연계 상담 보기 " + boardType, 940, 760, function(){
                        
                    }, initValue);
                    
                });
                
                container.addChild(vcBtnOpenCrisis, {
                    "rowIndex" : 0,
                    "colIndex" : 1
                })
                
            })(vcGrpForm);
            
            vcGrpCrisisLink.addChild(vcGrpForm, {
                 "autoSize" : "width"
            });
        });
        
    }
}