/************************************************
 * @파일명 : atdneMng.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 25. 오후 3:55:09
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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
	var bIsValid = false;
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	var bIsMod = util.Grid.isModified(app, "grd2", "MSG"||"SAVE",function(){
		
		//메시지 -> 확인 버튼 클릭 시
		//alert("H");
		procAfterSave();
		return false;
	},function(){
		procAfterSave();
		return false;
	})
	if(bIsMod){
		// 그리드 내 컬럼 유효성 체크
		bIsValid = util.validate(app, "grd2",'modify');
	}else{
		procAfterSave();
		return;
	}
	if(bIsValid){
		// 저장 서브미션 호출
		util.Submit.send(app, "subSave", function(pbSuccess){
			if(pbSuccess){
				if(app.lookup('subSave').getMetadata("msg")!=null && app.lookup('subSave').getMetadata("msg")=="-1"){
					util.Msg.alert(app, "저장을 실패하였습니다.", null, null, "저장 안내");
					procAfterSave();
					return;
				}else{
					procAfterSave();
					doList();
				}
			}
		});
		
	}else{
		procAfterSave();
		return;
	}
	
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
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsCombDeptCd");
    var vcDeptCombo = app.lookup("cmb2");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
	
	app.lookup('dti1').value = moment().format('YYYY-MM');
	
	app.lookup('comBtnGrid2').enabled = false;
	
	var btnInsert = app.lookup("btn13");
	btnInsert.visible = false;
	
	// 2022.11.22 이태호 추가
//	app.lookup("btn16").visible = false;
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
		    
		    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
		    
		    if (findDeptList.length > 0) {
		        dmSearch.setValue("DEPT_CD", userDeptCd);
		    } else {
		        vcDeptCombo.selectItem(0);
		    }
		    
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
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}


/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate = e.control;
    
    var grd = app.lookup("grd2");
    
    grd.setActivateRowGroup("CNSLTNT_ID", false);
    
}


/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore = e.control;
     
    var grd = app.lookup("grd1");
    
    grd.setActivateRowGroup("CNSLTNT_ID", true);
}


/*
 * "수정" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnUpdate2 = e.control;
   
    var grd = app.lookup("grd2");
    var grdAtendbIpb = app.lookup("ipb1");
    
    grd.readOnly = false;
    grd.setActivateRowGroup("CNSLTNT_ID", false);
    grd.clearSelection();
    
    app.lookup('dti3').readOnly = true;
    
    app.lookup('comBtnGrid2').enabled = true;
    
    util.Control.setVisible(app, true, ["btn13", "btn16"]);
    util.Control.setVisible(app, false, "btn14");

}


/*
 * "취소" 버튼(btnRestore2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestore2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnRestore2 = e.control;
    var grd = app.lookup("grd2");

	app.lookup('comBtnGrid2').enabled = false;
    app.lookup('dti3').readOnly = true;
    grd.readOnly = true;
    grd.setActivateRowGroup("CNSLTNT_ID", true);
    
    grd.revertData();
    
    util.Control.setVisible(app, false, ["btn13", "btn16"]);
    util.Control.setVisible(app, true, "btn14");
    
//    util.Control.redraw(app, "grd2");
//        var vcMdiCn = app.lookup("mdiCn");
//        var vcSelectedTabItem = vcMdiCn.getSelectedTabItem();
//        var vcItemCn = vcSelectedTabItem.content;
//        
//        if (vcItemCn instanceof cpr.controls.EmbeddedApp) {
//          
//            var vsAppId = "app/couns/mngr/workaltmntmng/attdneMng";
//            var a = app.getAppProperty(vsAppId);
//            cpr.core.App.load(vsAppId, function(loadedApp) {
//                a= loadedApp;
//                a.redraw();
//            });
//    }
    
}


/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 행추가
 */
function onComBtnGrid2Insert(e){
	/** 
     * @type udc.com.comBtnGrid
     */
    var comBtnGrid2 = e.control;
    var vnRowIdx = util.Grid.getIndex(app, "grd2");
    //alert(vnRowIdx);
    //app.lookup('grd2').getRowGroup('CNSLTNT_ID', 'gheader');
    var counsId = util.Grid.getCellValue(app, "grd2", "CNSLTNT_ID",vnRowIdx-1);
    if(counsId == null || counsId == undefined || counsId == ''){
    	//counsId = util.Auth.getUserInfo(app, 'USER_ID');
    	app.lookup('sipb1').readOnly = false;
    }
    app.lookup('dti3').readOnly = false;
    
    //선택 된 그룹헤더의 아이디를 기준으로 그 아래 행이 추가되며, 그 추가된 행의 아이디에 값이 자동으로 입력 된다.
    util.Grid.setCellValue(app, "grd2", "CNSLTNT_ID", counsId, vnRowIdx);
}
/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 행삭제
 */
function onComBtnGrid2Delete(e){
    var comBtnGrid2 = e.control;
    var vnRowIdx = util.Grid.getIndex(app, "grd2");
     app.lookup('dti3').readOnly = true;
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 행저장
 */
function onComBtnGrid2Save(e){
    var comBtnGrid2 = e.control;
    
}
/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 행취소
 */
function onComBtnGrid2Restore(e){
    var comBtnGrid2 = e.control;
     
    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
	var btnSearch = e.control;
	
	util.DataMap.reset(app, "dmSearch");
	
	app.lookup('dti1').value = moment().format('YYYY-MM');
	util.DataMap.setValue(app, "dmSearch", "DEPT_CD", util.Auth.getUserInfo(app, "DEPT_CD"));
	
    util.Control.redraw(app, "grpSearch");
    util.Control.redraw(app, "grd2");
    
    doList();
}

/*
 * "저장" 버튼(btnInsert2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnInsert2Click(e){
	var btnInsert2 = e.control;
	doSave();
	
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
	var sipb1 = e.control;
	
	var searchDeptCd = app.lookup('dmSearch').getValue('DEPT_CD');
    var param = {
        deptCd: searchDeptCd,
        isAdmin: false,    // 관리자 여부
    };
    
    util.Dialog.open(app, "app/couns/mngr/workaltmntmng/cyberConsultantSrch", "상담원 목록", 440, 540, function(e){
        var dialog = e.control;
        if (dialog.returnValue) { //팝업 화면이 닫힐 때 리턴 값에 따라 처리를 한다.
            var retValue = dialog.returnValue;
            
            var cnsltntId = retValue.getValue("USER_ID");   // 사용자아이디
            var consttNm = retValue.getValue("FLNM");       // 상담원이름
            
            console.log("### 선택된 상담원이름: ", consttNm);
            
            var dsList = app.lookup("dsList");
            dsList.setValue(0, "CONSTT_ID", cnsltntId);
            
            app.lookup("comSearchInput1").value = consttNm;
            app.lookup("cmnDaterangePicker1").focus();
            app.lookup("grpData").redraw();
        }
    },param);

//	var param = "N/A";
//	if(sipb1.value != "" && sipb1.value != null)	return;
//	util.Dialog.open(app, "app/couns/mngr/tempSearchName", "이름검색" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//		
//	},param);
//	util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerMulti", "종사자  검색 팝업", 940, 760, function(e) {
//        
//        //app.setHostProperty("returnValue", "");
//        //app.close();
//        
//        var dialog = e.control;
//        
//        if (dialog.returnValue != null) {
//            
//            //var tmpArr = dialog.returnValue.split("|");
//            /** @type cpr.data.DataSet */
//            var returnValue = dialog.returnValue.getRowDataRanged();
//            var vnRowIdx = util.Grid.getIndex(app, "grd2");
//            console.log(returnValue[0]);
//            console.log('vnRowIdx',vnRowIdx);
//            util.Grid.setCellValue(app, "grd2", "CNSLTNT_ID",returnValue[0].USER_ID,vnRowIdx);
//            util.Grid.setCellValue(app, "grd2", "CNSLTNT_NM",returnValue[0].FLNM_MASKING,vnRowIdx);
////          var txa3 = app.lookup("txa3");
////          txa3.value = JSON.stringify(returnValue.getRowDataRanged());
//            //console.log("datas", returnValue.getRowDataRanged());
//        }
//    }, {"orgCode" : ""});
	
}

/*
 * "저장" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e){
	var btn13 = e.control;
	
	if(!util.validate(app, "grd2")) return false;
	
	doSave();
}

function procAfterSave(){
	app.lookup('comBtnGrid2').enabled = false;
    var btnInsert = app.lookup("btn13");
    
    btnInsert.visible = false;
    
    var btnUpdate = app.lookup("btn14");
    
    btnUpdate.visible = true;
    app.lookup('dti3').readOnly = true;
    
    var grd = app.lookup("grd2");
    grd.readOnly = true;
    grd.setActivateRowGroup("CNSLTNT_ID", true);
	
}

/*
 * "일괄생성" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    // 서브미션 호출
    util.Submit.send(app, "subHanbang", function(pbSuccess){
        if(pbSuccess){
            doList("save");
//            util.Msg.alert(app, "ok ???", null, null, "안내");
//            if(app.lookup('subSave').getMetadata("msg")!=null && app.lookup('subSave').getMetadata("msg")=="-1"){
//                util.Msg.alert(app, "저장을 실패하였습니다.", null, null, "저장 안내");
//                return;
//            }else{
//                doList();
//            }
        }
    });
    
}
