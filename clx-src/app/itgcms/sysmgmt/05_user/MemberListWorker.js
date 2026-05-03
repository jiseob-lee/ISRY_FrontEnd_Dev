/************************************************
 * @파일명 : MemberListWorker.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 11. 오후 4:17:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.8.5. Cha.Yoon.Hee 디자인 수정]
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var instNm = "";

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
	
	var paraCn = app.getAppProperty("PARA_CN");
	
	//console.log("paraCn", paraCn);
	
	var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD")
	
	//console.log("untTaskwkSeCd", untTaskwkSeCd);
	
	var dmSearch = app.lookup("dmSearch");
	
    if (paraCn == "onlyUnitSystem") {
        //UNT_TASKWK_SE_CD
        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    }
    
    util.Submit.send(app, "subOnloadPersonal", function(pbSuccess) {
        if (pbSuccess) {
        	
			var dmUserInfo = app.lookup("dmUserInfo");
			
			if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
			    
				// 화면 구성시 필요한 데이터 조회
				util.Submit.send(app, "subOnload", function(pbSuccess) {
					if (pbSuccess) {
					    app.lookup("ipb1").focus();
						util.Control.redraw(app, ["rdb2"]);
						
						
                        if (paraCn == "onlyUnitSystem") {
                            //UNT_TASKWK_SE_CD
                            dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
                            
                            var cmb10 = app.lookup("cmb10");
                            
                            //console.log("items", cmb10.getItems());
                            
                            cmb10.selectItemByValue(untTaskwkSeCd);
                            
                            util.Control.redraw(app, ["cmb10"]);
                            
                            cmb10.readOnly = true;
                        }
                        
					}
				});
			
		    } else {
		        
		        var initValue = "";
		        
		        util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModifyPassword", "비밀번호 재확인" , 550, 200, function(/*cpr.events.CUIEvent*/ e) {
		            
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
		            if (!ValueUtil.isNull(returnValue)) {
		                if (returnValue == "1") {
		                    //alert("성공");
		                    
		                    //var dmSearch = app.lookup("dmSearch");
		                    dmSearch.clear();
		                    
                            if (paraCn == "onlyUnitSystem") {
                                //UNT_TASKWK_SE_CD
                                dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
                            }
                            
		                    
							// 화면 구성시 필요한 데이터 조회
							util.Submit.send(app, "subOnload", function(pbSuccess) {
								if (pbSuccess) {
								    app.lookup("ipb1").focus();
									util.Control.redraw(app, ["rdb2"]);
									
									
                                    if (paraCn == "onlyUnitSystem") {
                                        //UNT_TASKWK_SE_CD
                                        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
                                        
                                        var cmb10 = app.lookup("cmb10");
                                        
                                        //console.log("items", cmb10.getItems());
                                        
                                        cmb10.selectItemByValue(untTaskwkSeCd);
                                        
                                        util.Control.redraw(app, ["cmb10"]);
                                        
                                        cmb10.readOnly = true;
                                    }
                                    
								}
							});
				
		                }
		                //personalInfoRights
		            }
		                   
		        }, initValue, {
                    "headerVisible" : false
                }, "msg-pop");
		        
		    }
    	}
    });
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	app.lookup("")
	// 그리드 데이터 변경사항 체크
	if (util.Grid.isModified(app, "grdList", "CRM")) {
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
 * "종사자 등록" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    instNm = dmSearch.getValue("INST_NM");
    
    var initValue = {ENFSN_NO : "0",  CRUD_TYPE : "CREATE" };
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "종사자 등록" , 1000, 660, function(/*cpr.events.CUIEvent*/ e) {
        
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
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
        app.lookup("ipbInstNm").value = instNm;
        
        doList();
              
    }, initValue);
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
	var comPageIndex1 = e.control;
	
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            //var dmPage = app.lookup("dmPage");
            //console.log("totalCount", dmPage.getValue("totalCount"));
            //console.log("pageRowCount", dmPage.getValue("pageRowCount"));
            //console.log("pageNo", dmPage.getValue("pageNo"));
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
	var btnSearch = e.control;
	
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);
    
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess){
            util.Control.redraw(app, ["grpSearch"]);
        }
    });
    
}

/*
 * "수정" 버튼(btnSave2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSave2Click(e){
	//var btnSave2 = e.control;
	
	var grdList = app.lookup("grdList");
	console.log(grdList.getSelectedRow());
	
	if(grdList.getSelectedRow() == null || grdList.getSelectedRow() == 'null'){
	    util.Msg.alert(app, '수정할 종사자를 선택 바랍니다.');
	    return;
	}else{
	    detailPop("UPDATE");
	}
	
    
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(e){
	var btnReset = e.control;
	
	var dmSearch = app.lookup("dmSearch");
	dmSearch.reset();
	
	util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    dmSearch.reset();
    
    var dsAuthrtSeCd = app.lookup("dsAuthrtSeCd");
    
    dsAuthrtSeCd.clearFilter();
    
    var paraCn = app.getAppProperty("PARA_CN");
    
    var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD")
    
    if (paraCn == "onlyUnitSystem") {
        //UNT_TASKWK_SE_CD
        dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
        
        var cmb10 = app.lookup("cmb10");
        
        cmb10.selectItemByValue(untTaskwkSeCd);
    }
    
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    var dmSearch = app.lookup("dmSearch");
    instNm = dmSearch.getValue("INST_NM");
    
    //console.log("instNm", instNm);
    
    //var grdList = app.lookup("grdList");
    var no = grdList.getSelectedRow().getValue("ENFSN_NO");
    
    var userType = "WORKER";
    
    var initValue = {userType : userType, userNo : no};
    detailPop("UPDATE");
    
    //console.log("initValue", initValue);
    
//    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberView2", "회원 상세 조회" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//        
//        /*
//         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
//         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
//         */
//        /**@type cpr.controls.Dialog*/
//        var dialog = e.control;
//        var returnValue = dialog.returnValue;
//        
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */
//        if (!ValueUtil.isNull(returnValue)) {
//            doList("save");
//        }
//                
//    }, initValue);
    
}

function detailPop(pType){
    var grdList = app.lookup("grdList");
    var enfsnNo = grdList.getSelectedRow().getValue("ENFSN_NO");
    var userId = grdList.getSelectedRow().getValue("USER_ID");
    var initValue = { ENFSN_NO : enfsnNo, USER_ID : userId , CRUD_TYPE : pType };
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/MemberInfoModify4", "종사자 수정" , 1000, 660, function(/*cpr.events.CUIEvent*/ e) {
        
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
        if (!ValueUtil.isNull(returnValue)) {
            
        }
        
        app.lookup("ipbInstNm").value = instNm;
        
        doList();
        
    }, initValue);
}

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    // 버튼권한 처리
    util.Auth.setBtnUseAuth(app, ["btnSave"], ["btnSave2"], [], []);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb11SelectionChange(e){
    var cmb11 = e.control;
    
    var dsAuthrtSeCd = app.lookup("dsAuthrtSeCd");
    
    dsAuthrtSeCd.clearFilter();
    
    if (cmb11.value != "") {
        dsAuthrtSeCd.setFilter("CMMNS_CD_VALUE ^= '" + cmb11.value + "' or CMMNS_CD_VALUE == ''");
    }
    
    var dmSearch = app.lookup("dmSearch");
    
    dmSearch.setValue("AUTHRT_SE_CD", "");
    
    util.Control.redraw(app, ["grpSearch"]);
}
