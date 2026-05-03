/************************************************
 * @파일명 : workHrPrecon.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 24. 오후 3:19:48
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msYear = moment().format("YYYY");
var mcCtrl = null;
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
			onGrdListSelectionChange();
			
//			if(psStatus == "save"){
//				//갱신된 데이터가 조회되었습니다.
//				util.Msg.notify(app, "INF-M005");
//			}else{
//				//조회되었습니다.
//				util.Msg.notify(app, "INF-M001");
//			}
		}
	});
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdList", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdList")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    mcCtrl = app.lookup("comGridTitle3").getAppProperty("ctrl");
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
	util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
            
            if (findDeptList.length > 0) {
                dmSearch.setValue("DEPT_CD", userDeptCd);
            } else {
                vcDeptCombo.selectItem(0);
            }
            
            dmSearch.setValue("CRTR_YM", msYear);
            
            util.Control.redraw(app, "grpSearch2");
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            
        }
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
	// 그리드 데이터 변경사항 체크
//	if (util.Grid.isModified(app, "grdList", "CRM")) {
//		return false;
//	}
	
	// 조회조건 유효성 체크
	if(!util.validate(app, "grpSearch2")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");

    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
	dmSearch.reset();
	
	if (findDeptList.length > 0) {
	    dmSearch.setValue("DEPT_CD", userDeptCd);
	} else {
	    vcDeptCombo.selectItem(0);
	}
	
	dmSearch.setValue("CRTR_YM", msYear);
	
	util.Control.redraw(app, "grpSearch2");
	
}

/*
 * 그리드에서 selection-change 이벤트 발생 시 호출.
 * detail의 cell 클릭하여 설정된 selectionunit에 해당되는 단위가 선택될 때 발생하는 이벤트.
 */
function onGrdListSelectionChange(e){	
	var grdList = null;
	if(e == undefined){
		grdList = app.lookup('grdList');
	}else{		
		grdList = e.control;	
	}
	var init = false;
	//console.log("Selected Row Changed",grdList.getSelectedRow().getRowData().CNSLTNT_ID);
	if(grdList.getSelectedRow() == null || grdList.getSelectedRow() == undefined){
		util.DataSet.clear(app, 'dsList2');
		util.Control.reset(app, 'grp1');
		util.Control.redraw(app, 'grp1');
		//return;
		init = true;
	}
	if(!init){
		app.lookup("dmSearch").setValue("USER_ID", grdList.getSelectedRow().getRowData().CNSLTNT_ID);		
	}else{
		app.lookup("dmSearch").setValue("USER_ID",null);
	}
		
	util.Submit.send(app, "subList2", function(pbSuccess) {
		if(pbSuccess){
			//조회되었습니다.
			util.Msg.notify(app, "INF-M001");
		}
	});
	
}

/*
 * "다운로드" 버튼(btnDownload)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDownloadClick(e){
    var btnDownload = e.control;
    
    var vcCtrl = mcCtrl;
    var comTitle = app.lookup("comGridTitle3");
    var exportTitle = !ValueUtil.isNull(comTitle.getAppProperty("exportExcelTitle")) ? comTitle.getAppProperty("exportExcelTitle") : comTitle.getAppProperty("title");
    var vcSelectedYear = app.lookup("dti1").value;
    var dmDownload = app.lookup("dmDownload");
    dmDownload.setValue("exportTitle", exportTitle);
    
    /** @type cpr.controls.Grid */
    var vcGrid = app.lookup(vcCtrl.id);
    
    util.Submit.send(app, "subDownload", function(pbSuccess){
        if(pbSuccess) {
            //if (dmDownload.getValue("registeredDownload") != "1") {
                //util.Msg.alert(app, "엑셀 다운로드는 개인정보 보호 대상입니다.\n보안담당자나 시스템 담당자에게\n별도 신청하시기 바랍니다.");
                //return;
            //}
            
            //if (dmDownload.getValue("personalInfo") == "1") {
                util.Dialog.open(app, "app/itgcms/sysmgmt/09_exceldownload/BulkPersonalInfoDownload", "개인정보 다운로드 사유 입력", 675, 410, function(e) {
                    var dialog = e.control;
                    
                    if(dialog.returnValue != null && dialog.returnValue == "SUCCESS") {
                        // 개인정보가 포함시 권한이 있을 경우
                        var _app = vcCtrl.getAppInstance();
                        util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("exportHiddenColumns"), app.getAppProperty("exportExcludePart")); 
                    }
                }, {
                    "smsToken2" : dmDownload.getValue("smsToken2"),
                    "exportTitle" : dmDownload.getValue("exportTitle"),
                    "vcGrid": vcGrid
                });
            //} else {
                // 개인정보가 포함되지 않은 엑셀 다운로드
                //var _app = vcCtrl.getAppInstance();
                //util.Grid.exportData(_app, vcCtrl.id, exportTitle, null, "xlsx", null, !app.getAppProperty("xportHiddenColumns"), app.getAppProperty("exportExcludePart"));
            //}
        }
    });
}
