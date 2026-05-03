/************************************************
 * @파일명 : MemberJoin4.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 3. 29. 오전 9:50:59
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

var mnSelectTabId = 1; //최초 선택된 탭
var maStepGrpId = ["grp1", "grp2", "grp5", "grp67"];

var atfino = "";

var test1 = false;
var test2 = false;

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
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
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
    
    var initValue = "";
    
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

    /** @type cpr.controls.HTMLSnippet */
    var hspt1 = app.lookup("hspt1");
    /** @type cpr.controls.HTMLSnippet */
    var hspt2 = app.lookup("hspt2");
    /** @type cpr.controls.HTMLSnippet */
    var hspt3 = app.lookup("hspt3");
    /** @type cpr.controls.HTMLSnippet */
    var hspt4 = app.lookup("hspt4");

    //hspt1.style.css("overflow", "auto !important");
    //hspt2.style.css("overflow", "auto !important");
    //hspt3.style.css("overflow", "auto !important");
    //hspt4.style.css("overflow", "auto !important");
    
    //hspt1.style.addClass("cl-embeddedapp");
    //hspt2.style.addClass("cl-embeddedapp");
    //hspt3.style.addClass("cl-embeddedapp");
    //hspt4.style.addClass("cl-embeddedapp");


	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		if (pbSuccess) {
			
		    var dmFullFourteen = app.lookup("dmFullFourteen");
		    //console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
		    
            var dsAddrAreaSido = app.lookup("dsAddrAreaSido");
            var dsAddrAreaSgg = app.lookup("dsAddrAreaSgg");
            var dsAddrArea = app.lookup("dsAddrArea");
            
            dsAddrAreaSido.clear();
            dsAddrAreaSgg.clear();
            
            var rowDatas = dsAddrArea.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsAddrAreaSido.pushRowData(newRowData);
                    dsAddrAreaSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
    
            var comboBox_1 = app.lookup("cmb3");
            
            //var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();
            //console.log(arr);
            for (var i=0; i < arr.length; i++) {
                //console.log(arr[i]["CTPV_SGG_CD"]);
                comboBox_1.addItem(new cpr.controls.Item(
                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                ));
            }
            
            //if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                //comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            //}
            
            
    		app.lookup("rdb10").value = "N";  // 학부모 - 정보제공동의 1
    		app.lookup("rdb11").value = "N";  // 학부모 - 정보제공동의 2
    		app.lookup("rdb13").value = "N";  // 청소년 - 정보제공동의 1
    		app.lookup("rdb14").value = "N";  // 청소년 - 정보제공동의 2
    		
    		app.lookup("cmb12").value = "0";  // 청소년 - 거주지역 1
    		app.lookup("cmb15").value = "0";  // 청소년 - 거주지역 2
    		app.lookup("cmb21").value = "0";  // 학부모 - 거주지역 1
    		app.lookup("cmb22").value = "0";  // 학부모 - 거주지역 2
    		
    		//app.lookup("cmb23").value = "0";  // 기관 - 기존 기관 선택
    		app.lookup("cmb24").value = "";  // 기관 - 대표 이메일 주소
    		app.lookup("cmb4").value = "0";  // 기관 - 기관 유형
    		app.lookup("cmb5").value = "";  // 기관 - 상위 기관
    		app.lookup("cmb7").value = "0";  // 기관 - 서비스 내용
    		app.lookup("cmb8").value = "0";  // 기관 - 주요시행기관
    		app.lookup("cmb9").value = "0";  // 기관 - 시설기관
    		app.lookup("cmb11").value = "0";  // 기관 - 사회복지시설
    		app.lookup("cmb10").value = "0";  // 기관 - 대표직업
    		
    		app.lookup("cmb1").value = "0";  // 종사자 - 역할 구분
    		app.lookup("cmb2").value = "0";  // 종사자 - 자격 구분
    		app.lookup("cmb25").value = "";  // 종사자 - 이메일
    		
    		app.lookup("cmb14").value = "";  // 청소년 - 이메일
    		app.lookup("cmb20").value = "";  // 학부모 - 이메일
    		
    		app.lookup("cmb3").value = "";  // SNS 구분
    		
    		app.lookup("cmb27").value = "";  // 단위 시스템
    		
    		app.lookup("rdb1").value = "N";  // 기관장 여부
    		
    		var dmOrgDetail = app.lookup("dmOrgDetail");
            var comboBox_1 = app.lookup("cmb6");
            
            var dsAddrArea = app.lookup("dsAddrArea");
            var arr = dsAddrArea.getRowDataRanged();
            //console.log(arr);
            for (var i=0; i < arr.length; i++) {
                //console.log(arr[i]["CTPV_SGG_CD"]);
                comboBox_1.addItem(new cpr.controls.Item(
                    (arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                ));
            }
            
            if (dmOrgDetail != null && dmOrgDetail.getValue("RGN_CD") != null && dmOrgDetail.getValue("RGN_CD") != "") {
                comboBox_1.value = dmOrgDetail.getValue("RGN_CD");
            }
            
            util.Control.redraw(app, "rdb7");
            
            var dmProfile = app.lookup("dmProfile");
            var profile = dmProfile.getValue("PROFILE");
            
            //console.log("profile", profile);
            
            if (profile == "dev2" || profile == "real2") {  // 인터넷망일 때
                util.Control.setVisible(app, false, ["grp78", "grp10", "hspt4"]);
                util.Control.setVisible(app, true, ["grp8", "grp79", "hspt9"]);
                
            } else {  // 행정망일 때
                util.Control.setVisible(app, false, ["grp8", "grp79", "hspt9"]);
                util.Control.setVisible(app, true, ["grp78", "grp10", "hspt4"]);
            }
            
            var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
            cmnsinglefileupload1.setAppProperty("atfino", atfino);
            cmnsinglefileupload1.setAppProperty("atcmflClNm", "서명사진");
            var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
            cmnsinglefileupload2.setAppProperty("atfino", atfino);
            cmnsinglefileupload2.setAppProperty("atcmflClNm", "증명사진");
            
            util.Control.redraw(app, ["cmb27"]);
            
		}
	});
	
	var cmnStepProgress = app.lookup("cmnStepProgress");
	cmnStepProgress.step = 1;
	
	
	util.Control.setVisible(app, false, ["grp2", "grp1", "grp67", "grp24", "grp30", "grp31", "grpFltBtns"]);
    util.Control.setVisible(app, true, ["grp1"]);
    //util.Control.setVisible(app, false, ["grp1", "grp2", "grp5", "grp67", "grp24", "grp30", "grp31", "btnLogin", "btnAgree"]);
    //util.Control.setVisible(app, true, ["grp5", "grpFltBtns", "btnSave", "rdb3"]);
    //util.Control.setVisible(app, true, ["grp5", "grpFltBtns", "btnSave"]);
    
    
}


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


/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType){
    
    if(psType == "READ"){        
        
        util.Control.setReadOnly(app, true, ["grpData"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, ["btnUpdate", "btnDelete"]);
        
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
        } else if (psType == "UPDATE") {
        	            
            msCrudType = "UPDATE";
        }
                
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, false, ["btnUpdate", "btnDelete"]);
    }
    
    util.Control.redraw(app, "grpContsDef");
}
exports.setDtlCrud = setDtlCrud;


/**
 * 메인 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setMasterCrud(psType){
    var voHostApp = app.getHostAppInstance();
        
    if(voHostApp.hasAppMethod("setMstCrud")){
        return voHostApp.callAppMethod("setMstCrud", psType);
    }
}
exports.setMasterCrud = setMasterCrud;


/*
 * "종사자" 아웃풋(opt3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt3Click(e){
	var opt3 = e.control;
	selectType("worker");
}

/*
 * "기관" 아웃풋(opt5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt5Click(e){
	var opt5 = e.control;
	selectType("institute");
}

/*
 * "청소년" 아웃풋(opt9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt9Click(e){
	var opt9 = e.control;
	selectType("teenager");
}

/*
 * "학부모" 아웃풋(opt10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt10Click(e){
	var opt10 = e.control;
	selectType("schoolparent");
}

function selectType(type) {
	
	var dmType = app.lookup("dmType");
	dmType.setValue("type", type);
	
	var cmnStepProgress = app.lookup("cmnStepProgress");
	cmnStepProgress.step = 2;
	
	util.Control.setVisible(app, false, ["grp1", "grp5", "grp67", "grp24", "grp30", "grp31", "btnSave", "btnLogin"]);
    util.Control.setVisible(app, true, ["grp2", "grpFltBtns", "btnAgree"]);
}

/*
 * "동의" 버튼(btnAgree)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAgreeClick(e){
	var btnAgree = e.control;
	
    var rdb3 = app.lookup("rdb3");
    var rdb2 = app.lookup("rdb2");
    var rdb15 = app.lookup("rdb15");
    var rdb16 = app.lookup("rdb16");
    var rdb8 = app.lookup("rdb8");
    
	//var rdb2 = app.lookup("rdb2");
	//var rdb3 = app.lookup("rdb3");
	
	//if (rdb2.value != "Y") {
    if (rdb3.value != "Y" || rdb2.value != "Y") {
		//util.Msg.alert(app, "개인정보 처리방침에 동의해주시기 바랍니다.");
		util.Msg.alert(app, "청소년 안전망 시스템 개인정보 수집·보유·이용·제공·연계 동의서에 동의해 주시기 바랍니다.");
		
	//} else if (rdb3.value != "Y") {
		//util.Msg.alert(app, "개인정보 처리방침에 동의해주시기 바랍니다.");
	
	} else if (rdb8.value != "Y") {
	    util.Msg.alert(app, "보안서약서에 동의해주시기 바랍니다.");
	    
	} else {
		
		var dmType = app.lookup("dmType");
		
		var cmnStepProgress = app.lookup("cmnStepProgress");
		cmnStepProgress.step = 3;
		
		util.Control.setVisible(app, false, ["grp1", "grp2", "grp5", "grp67", "grp24", "grp30", "grp31", "btnLogin", "btnAgree"]);
				
		if (dmType.getValue("type") == "worker") {
	    	util.Control.setVisible(app, true, ["grp5", "grpFltBtns", "btnSave"]);
	    	
	    } else if (dmType.getValue("type") == "institute") {
	    	
		    util.Submit.send(app, "subMaxInstCd", function(pbSuccess) {
		        if (pbSuccess) {
		            
		            var dmMaxInstCd = app.lookup("dmMaxInstCd");
		            var orgCode = dmMaxInstCd.getValue("MAX_INST_CD");
		            
		            var dmOrgDetail = app.lookup("dmOrgDetail");
    				dmOrgDetail.setValue("INST_CD", orgCode);
    				
    				var dmOrgCode = app.lookup("dmOrgCode");
    				dmOrgCode.setValue("orgCode", orgCode);
    				
    				//var cmb23 = app.lookup("cmb23");
    				//var item = cmb23.getItem(1);
    				//item.value = orgCode;
    				
	    			util.Control.setVisible(app, true, ["grp24", "grpFltBtns", "btnSave"]);
	    		}
	    	});
	    	
	    } else if (dmType.getValue("type") == "teenager") {
	    	util.Control.setVisible(app, true, ["grp30", "grpFltBtns", "btnSave"]);
	    	
	    } else if (dmType.getValue("type") == "schoolparent") {
	    	util.Control.setVisible(app, true, ["grp31", "grpFltBtns", "btnSave"]);
	    }
	}
}


/*
 * "단위 시스템 입력" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
	var btn6 = e.control;
	
    var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
    var rowDatas = dsWorkerUnitSystem.getRowDataRanged();
    //console.log("rowDatas 1", rowDatas);
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/UserUnitSystem", "사용자 단위 시스템 입력", 940, 760, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue != "") {
	        
	        var tmpList = dialog.returnValue.split("&");
	        
	        dsWorkerUnitSystem.clear();
	        
	        for (var i=0; i < tmpList.length; i++) {
	        	
	        	var tmpArr = tmpList[i].split("|");
	        	
				var rowData = {
					"UNT_TASKWK_SE_NM" : tmpArr[0],
					"OGDP_INST_NM" : tmpArr[1],
					"OGDP_DEPT_NM" : tmpArr[2],
					"UNT_TASKWK_SE_CD" : tmpArr[3],
					"OGDP_INST_NO" : tmpArr[4],
					"OGDP_DEPT_CD" : tmpArr[5]
				};
				
	        	dsWorkerUnitSystem.addRowData(rowData);
	        }
	        
	        dsWorkerUnitSystem.commit();
        }
    
    }, {"rowDatas" : rowDatas});
    
}

function testf1() {
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    var atfino1 = cmnsinglefileupload1.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "") {
        atfino = atfino1;
        console.log("atfino1", atfino);
        var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
        cmnsinglefileupload2.setAppProperty("atfino", atfino);
    }
    
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    cmnsinglefileupload2.setAppProperty("atcmflClNm", "증명사진");
    cmnsinglefileupload2.callAppMethod("send", testf2);
    
    test1 = true;
    
    if (test1 && test2) {
        saveWorker();
    }
}
function testf2() {
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var atfino1 = cmnsinglefileupload2.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "") {
        atfino = atfino1;
    }
    console.log("atfino2", atfino);
    
    test2 = true;
    
    if (test1 && test2) {
        saveWorker();
    }
}

/*
 * "정보저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
	
	var btnSave = e.control;
	
	//console.log(window);
	//self.scrollTo(0, 0);
	//window.screenTop = 0;
	
	var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
	cmnsinglefileupload1.setAppProperty("atcmflClNm", "서명사진");
	cmnsinglefileupload1.callAppMethod("send", testf1);
	
}

function saveWorker() {
    
    var dmWorkerDetail = app.lookup("dmWorkerDetail");
    
    dmWorkerDetail.setValue("ATFINO", atfino);
    
    util.Submit.send(app, "subWorkerSave", function(pbSuccess) {
        
        if (pbSuccess) {
            
            var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
            
            //alert(dmMemberInfoCheck.getValue("resultStr"));
            
            if (dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
            } else {
                util.Msg.alert(app, "회원 가입이 신청되었습니다.");
                
                var cmnStepProgress = app.lookup("cmnStepProgress");
                cmnStepProgress.step = 4;
                
                util.Control.setVisible(app, false, ["grp1", "grp2", "grp5", "grp24", "grp30", "grp31", "btnSave", "btnAgree"]);
                util.Control.setVisible(app, true, ["grp67", "grpFltBtns", "btnLogin"]);
                
                //window.scrollTo(0, 0);
                //location.href = "#appheader";
                //app.lookup("grp67").scrollTo(0, 999990);
                //console.log(app.getRootAppInstance().lookup("mdiCn")); //.scrollTo(0, 0); //scrollTop = 0;
                //console.log("scrollTop", document.querySelector("#uuid-" + app.getRootAppInstance().lookup("mdiCn").uuid).scrollTop);
                
                //console.log("scrollTop", document.querySelector("#uuid-" + app.getRootAppInstance().lookup("mdiCn").uuid + " .cl-scrollbar").scrollTop);
                
                //document.querySelector("#uuid-" + app.getRootAppInstance().lookup("mdiCn").uuid + " .cl-scrollbar").scrollTop = 0;
                
                //document.querySelector("#uuid-" + app.getRootAppInstance().lookup("mdiCn").uuid + " .cl-scrollbar").style.minHeight="100%";
                //console.log("scrollTop", app.getRootAppInstance().lookup("mdiCn").scrollTop);
                //document.querySelector("#uuid-" + app.getRootAppInstance().lookup("mdiCn").uuid).scrollTop = 0;
                
                test1 = false;
                test2 = false;
            }
        }
    });
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti6ValueChange(e){
	
	var dti6 = e.control;
	
	//console.log("dti6", dti6.value);
	
	var dmFullFourteen = app.lookup("dmFullFourteen");
	//console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
	
	if (dti6.value < dmFullFourteen.getValue("fullFourteen")) {
		util.Control.setVisible(app, false, ["grp59"]);
	    util.Control.setVisible(app, true, ["grp53"]);
	} else {
		util.Control.setVisible(app, false, ["grp53"]);
	    util.Control.setVisible(app, true, ["grp59"]);
	}
	
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb21SelectionChange(e){
	var cmb21 = e.control;
	selectSido(cmb21.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb12SelectionChange(e){
	var cmb12 = e.control;
	selectSido(cmb12.value);
}

function selectSido(sido) {
	
    var dsAddrAreaSgg = app.lookup("dsAddrAreaSgg");
    var dsAddrArea = app.lookup("dsAddrArea");
    
    var rowDatas = dsAddrArea.getRowDataRanged();
    
    //console.log("rowDatas", rowDatas);
    
    var arrTmp = new Array();
    dsAddrAreaSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == sido && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsAddrAreaSgg.pushRowData(newRowData);
                dsAddrAreaSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
	//app.lookup("cmb12").value = "0";
	app.lookup("cmb15").value = "0";
	//app.lookup("cmb21").value = "0";
	app.lookup("cmb22").value = "0";
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb24SelectionChange(e){
	var cmb24 = e.control;
	
    var ipb3 = app.lookup("ipb44");
    
    ipb3.value = cmb24.value;
    
    if (cmb24.value == "0") {
        ipb3.value = "";
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
	var cmb14 = e.control;
	
    var ipb3 = app.lookup("ipb29");
    
    ipb3.value = cmb14.value;
    
    if (cmb14.value == "0") {
        ipb3.value = "";
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb20SelectionChange(e){
	var cmb20 = e.control;
	
    var ipb3 = app.lookup("ipb46");
    
    ipb3.value = cmb20.value;
    
    if (cmb20.value == "0") {
        ipb3.value = "";
    }
}

/*
 * "선택하기" 아웃풋(opt35)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt35Click(e){
	var opt35 = e.control;
	
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("INST_CD");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("INST_CD");
    var orgName = dmOrgDetail.getValue("INST_NM");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        //console.log("dialog.returnValue", dialog.returnValue);
        var returnValue = dialog.returnValue;
        
        //console.log("returnValue", returnValue);
        
        //util.Submit.send(app, "subOrganizationDetail", function(pbSuccess) {
        	//if (pbSuccess) {
        		
        		//var unitCode = dmOrgDetail.getValue("UNIT_CODE");
        		
        		if (returnValue != null) {
        			
        			var tmpArr = returnValue.indexOf("|") > -1 ? returnValue.split("|") : new Array(3);
        			var unitCode = tmpArr[0];
        			var unitName = tmpArr[1];
        			var unitCount = tmpArr[2];
        			
        			dmOrgDetail.setValue("UNIT_NM", unitName);
        			dmOrgDetail.setValue("UNIT_COUNT", Number(unitCount));
        			
        			//console.log("INST_CD", dmOrgDetail.getValue("INST_CD"));
        			//console.log("UNIT_NM", dmOrgDetail.getValue("UNIT_NM"));
        			
        			util.Control.redraw(app, "ipb8");
        			
	        		if (unitCode.indexOf(",4,") > -1 || unitCode.indexOf(",5,") > -1 || unitCode.indexOf(",6,") > -1) {
	        			util.Tab.setVisibleTabItem(app, "tab2", 2, true);
	        		} else {
	        			util.Tab.setVisibleTabItem(app, "tab2", 2, false);
	        		}
	        		
	        		if (unitCode.indexOf(",9,") > -1) {
	        			util.Tab.setVisibleTabItem(app, "tab2", 3, true);
	        		} else {
	        			util.Tab.setVisibleTabItem(app, "tab2", 3, false);
	        		}
        		}
        		
            	app.lookup("tab2").redraw();
            //}
        //});
        
    }, {"orgCode" : orgCode, "orgName" : orgName});
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddr2Click(e){
	var searchinputAddr2 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr2");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail2");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno2");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            var cmb4 = app.lookup("cmb6");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick(e){
	var searchinputAddr = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            // 지역 구분 코드
            var cmb4 = app.lookup("cmb3");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            //console.log("tmpArr[4]", "'" + tmpArr[4] + "'");
            //console.log("'" + (tmpArr[3] + (tmpArr[4] != null && tmpArr[4].trim() != "" ? " - " : "") + tmpArr[4]).trim() + "'");
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb25SelectionChange(e){
	var cmb25 = e.control;

    var ipb3 = app.lookup("ipb54");
    
    ipb3.value = cmb25.value;
    
    if (cmb25.value == "0") {
        ipb3.value = "";
    }	
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb23SelectionChange(e){
	var cmb23 = e.control;
	
	//console.log("cmb23", cmb23.value);
	
    var dmOrgDetail = app.lookup("dmOrgDetail");
	dmOrgDetail.setValue("INST_CD", cmb23.value);
	
	var dmOrgCode = app.lookup("dmOrgCode");
	dmOrgCode.setValue("orgCode", cmb23.value);
	
}

/*
 * "실명 확인" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e){
	var btn5 = e.control;
	
	//var opt36 = app.lookup("opt36");
	//opt36.value = "실명 확인 됨";
}

/*
 * "중복 확인" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
	var btn7 = e.control;
	
	var ipb1 = app.lookup("ipb55");
	var id = ipb1.value;
	//alert(id);
	if (id == null) {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";
	//} else {
		//checkVal.value = "사용가능";
	//}


    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("checkVal");
        
        //alert("idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
	
}

/*
 * "중복 확인" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	
	var ipb1 = app.lookup("ipb53");
	var id = ipb1.value;
	//alert(id);
	if (id == null) {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";
	//} else {
		//checkVal.value = "사용가능";
	//}


    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("checkVal2");
        
        //alert("idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
	
}

/*
 * "중복 확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	
	var ipb1 = app.lookup("ipb48");
	var id = ipb1.value;
	//alert(id);
	if (id == null) {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";
	//} else {
		//checkVal.value = "사용가능";
	//}


    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("checkVal3");
        
        //alert("idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
	
}

/*
 * "중복 확인" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	
	var ipb1 = app.lookup("ipb56");
	var id = ipb1.value;
	//alert(id);
	if (id == null) {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);
	
	//var checkVal = app.lookup("checkVal");
	//if (id == "test") {
		//checkVal.value = "사용불가";
	//} else {
		//checkVal.value = "사용가능";
	//}


    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("checkVal4");
        
        //alert("idExists : " + dmCheckId.getValue("idExists"));
        
        if (dmCheckId.getValue("idExists") == 1) {
            checkVal.value = "사용 불가";
        } else if (dmCheckId.getValue("idExists") == 0) {
            checkVal.value = "사용 가능";
        } else {
            checkVal.value = "";
        }
    });
	
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb4Blur(e){
    var ipb4 = e.control;
    
    //var val = app.lookup("ipb3").value + app.lookup("ipb4").value;
    //var result = util.Validator.checkRRNO(val);
    
    //if (!result) {
        //alert("주민등록번호가 유효하지 않습니다.");
    //}
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb10Keyup(e){
    var ipb10 = e.control;
    if (ipb10.displayText != null && ipb10.displayText.trim() != "") {
        ipb10.value = util.Validator.phoneFormatter(ipb10.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb5Keyup(e){
    var ipb5 = e.control;
    if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        ipb5.value = util.Validator.phoneFormatter(ipb5.displayText, 1);
    }
}

/*
 * "로그인" 버튼(btnLogin)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnLoginClick(e){
    var btnLogin = e.control;
    
    app.close();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb3ItemClick(e){
    var rdb3 = e.control;
    radioClick();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb2ItemClick(e){
    var rdb2 = e.control;
    radioClick();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb15ItemClick(e){
    var rdb15 = e.control;
    radioClick();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb16ItemClick(e){
    var rdb16 = e.control;
    radioClick();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb8ItemClick(e){
    var rdb8 = e.control;
    radioClick();
}

function radioClick() {
    var rdb3 = app.lookup("rdb3").value;
    var rdb2 = app.lookup("rdb2").value;
    var rdb15 = app.lookup("rdb15").value;
    var rdb16 = app.lookup("rdb16").value;
    var rdb8 = app.lookup("rdb8").value;
    
    var cbx1 = app.lookup("cbx1");
    
    if (rdb3 == "Y" && rdb2 == "Y" && rdb15 == "Y" && rdb16 == "Y" && rdb8 == "Y") {
        cbx1.checked = true;
    } else {
        cbx1.checked = false;
    }
}

/*
 * 체크 박스에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onCbx1Click(e){
    var cbx1 = e.control;
    
    var rdb3 = app.lookup("rdb3");
    var rdb2 = app.lookup("rdb2");
    var rdb15 = app.lookup("rdb15");
    var rdb16 = app.lookup("rdb16");
    var rdb8 = app.lookup("rdb8");
    
    setTimeout (function() {
        if (cbx1.checked) {
            rdb3.value = "Y";
            rdb2.value = "Y";
            rdb15.value = "Y";
            rdb16.value = "Y";
            rdb8.value = "Y";
        } else {
            rdb3.value = "N";
            rdb2.value = "N";
            rdb15.value = "N";
            rdb16.value = "N";
            rdb8.value = "N";
        }
    }, 400);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb27SelectionChange(e){
    var cmb27 = e.control;
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.setValue("unitTaskWork", cmb27.value);
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

            var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            var insertRow = dsOrganization.insertRow(dsOrganization.getRowCount() == 0 ? 0 : dsOrganization.getRowCount() - 1);
            var newRowData = {
                "INST_NO": "0",
                "INST_NM": "- 해당 사항 없음 -"
            };
            insertRow.setRowData(newRowData);
            
            var dsOrgRegionSido = app.lookup("dsOrgRegionSido");
            var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
            var dsOrgRegion = app.lookup("dsOrgRegion");
            
            dsOrgRegionSido.clear();
            dsOrgRegionSgg.clear();
            
            var rowDatas = dsOrgRegion.getRowDataRanged();
            //console.log("rowDatas.length", rowDatas.length);
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    //console.log("newRowData", newRowData);
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
            var cmb26 = app.lookup("cmb26");
            cmb26.value = "";
            var cmb28 = app.lookup("cmb28");
            cmb28.value = "";
            var cmb29 = app.lookup("cmb29");
            cmb29.value = "";

            util.Control.redraw(app, ["cmb26", "cmb28", "cmb29"]);
        }
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb26SelectionChange(e){
    var cmb26 = e.control;
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb26.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb28 = app.lookup("cmb28");
    cmb28.value = "";
    var cmb29 = app.lookup("cmb29");
    cmb29.value = "";
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    dmListParam.setValue("engCtpvNm", cmb26.value);
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb28"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb28SelectionChange(e){
    var cmb28 = e.control;
    
    var cmb29 = app.lookup("cmb29");
    cmb29.value = "";
    
    var cmb26 = app.lookup("cmb26");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb28.value != null && cmb28.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb28.value + "'");
    //} else if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    
    if (cmb28.value != null && cmb28.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb28.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
    
    } else if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");

        dmListParam.setValue("engCtpvNm", cmb26.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
        
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb29SelectionChange(e){
    var cmb29 = e.control;
    
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", cmb29.value);
    
    var dsOrgDept = app.lookup("dsOrgDept");
            
    dsOrgDept.clearData();
    
    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
        if (pbSuccess) {
            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
            var newRowData = {
                "INST_NO": cmb29.value,
                "DEPT_CD": "0",
                "DEPT_NM": "- 해당 사항 없음 -"
            };
            insertRow.setRowData(newRowData);
            
            var cmb30 = app.lookup("cmb30");
            cmb30.value = "";
        }
    });
}

