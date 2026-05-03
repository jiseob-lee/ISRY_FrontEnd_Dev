/************************************************
 * memJoin.js
 * Created at 2021. 10. 27. 오전 9:18:31.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

var fullFourteen = false;  // 만 14세 이상 여부

var atfino = "";

var test1 = false;
var test2 = false;

var enfsnNo = ""; // 종사자 번호


var enfsnNoFromList = "";
var userIdFromList = "";

/**
 * 쿠키를 설정합니다.
 * 
 * @param {String} psName
 * @param {Strubg} psValue
 * @param {Number} pnExpireDate
 */
function setCookie(psName, psValue, pnExpireDate) {
    var voToday = new Date();
    voToday.setDate(voToday.getDate() + parseInt(pnExpireDate));
    document.cookie = psName + "=" + escape(psValue) + ";path=/;expires=" + voToday.toGMTString() + ";";
}


/**
 * 쿠키를 가져옵니다.
 * @param {String} psName
 */
function getCookie(psName) {
    var vsCookie = document.cookie + ";";

    var vaItems = vsCookie.split(";");
    var vnItemLen = vaItems.length;
    var item = null;
    var voItemInfo = null;
    for (var i = 0; i < vnItemLen; i++) {
        item = vaItems[i];
        voItemInfo = item.split("=");
        if (psName == voItemInfo[0].trim()) {
            return unescape(voItemInfo[1]);
        }
    }
    return "";
}

function deleteCookie(name) {
    var expireDate = new Date();
    expireDate.setDate(expireDate.getDate() - 1);
    document.cookie = name + "= " + "; expires=" + expireDate.toGMTString() + "; path=/";
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var initValue = app.getHostProperty("initValue");
    
    var memberType = util.Auth.getUserInfo(app, "MEMBER_TYPE");
    var userId = util.Auth.getUserInfo(app, "USER_ID");
	
	//console.log("memberType", memberType);
	//console.log("userId", userId);
	
	var dmUserInfo = app.lookup("dmUserInfo");
	dmUserInfo.setValue("USER_ID", userId);
	
    if (initValue != null || memberType == "종사자") {
    	app.lookup("tab1").visible = false;
    	app.lookup("tab2").visible = false;
    	app.lookup("tab3").visible = false;
    	dmUserInfo.setValue("USER_TYPE", "WORKER");
    	if (initValue != null) {
    	    app.lookup("btn22").visible = true;
    	}
    	workerLoad();
    	
    } else if (memberType == "기관") {
    	app.lookup("tab1").visible = false;
    	app.lookup("tab2").visible = false;
    	app.lookup("tab3").visible = true;
    	dmUserInfo.setValue("USER_TYPE", "INSTITUTE");
    	
    } else if (memberType == "청소년") {
    	app.lookup("tab1").visible = false;
    	app.lookup("tab2").visible = true;
    	app.lookup("tab3").visible = false;
    	dmUserInfo.setValue("USER_TYPE", "YOUTH");
    	
    } else if (memberType == "보호자") {
    	app.lookup("tab1").visible = false;
    	app.lookup("tab2").visible = true;
    	app.lookup("tab3").visible = false;
    	dmUserInfo.setValue("USER_TYPE", "GUARDIAN");
    }
    
	//console.log("USER_ID", dmUserInfo.getValue("USER_ID"));
	//console.log("USER_TYPE", dmUserInfo.getValue("USER_TYPE"));
	
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
		    if (initValue != null || memberType == "종사자") {
		    	dmUserInfo.setValue("USER_TYPE", "WORKER");
		    	
		    } else if (memberType == "기관") {
		    	dmUserInfo.setValue("USER_TYPE", "INSTITUTE");
		    	
		    } else if (memberType == "청소년") {
		    	dmUserInfo.setValue("USER_TYPE", "YOUTH");
		    	
		    } else if (memberType == "보호자") {
		    	dmUserInfo.setValue("USER_TYPE", "GUARDIAN");
		    }
		    
            app.lookup("cmnemailaddr3").dsDomain = app.lookup("dsEmailDomains");
            
            if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                util.Submit.send(app, "subOnload3", function(pbSuccess) {
                    if (pbSuccess) {
                        
					    if (initValue != null || memberType == "종사자") {
					    	//workerLoad();
					    	
					    } else if (memberType == "기관") {
					    	instituteLoad();
					    	
					    } else if (memberType == "청소년") {
					    	youthGuardianLoad();
					    	
					    } else if (memberType == "보호자") {
					    	youthGuardianLoad();
					    }
                        var newRowData = {
                            "CMMNS_CD_VALUE_NM": "- 선택 -",
                            "CMMNS_CD_VALUE": "",
                        };
                        app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
                        app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
                        app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
                        app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
                        app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
                    }
                });
                
            } else {
                console.log("tttt");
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
                            
                            util.Submit.send(app, "subOnload3", function(pbSuccess) {
                                if (pbSuccess) {

								    if (initValue != null || memberType == "종사자") {
								    	//workerLoad();
								    	
								    } else if (memberType == "기관") {
								    	instituteLoad();
								    	
								    } else if (memberType == "청소년") {
								    	youthGuardianLoad();
								    	
								    } else if (memberType == "보호자") {
								    	youthGuardianLoad();
								    }
                                    var newRowData = {
                                        "CMMNS_CD_VALUE_NM": "- 선택 -",
                                        "CMMNS_CD_VALUE": "",
                                    };
                                    app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
                                    app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
                                }
                            });
                        }
                    }
                           
                }, initValue, {
                    "headerVisible" : false
                }, "msg-pop");
                
            }
        }
    });
    
}

function instituteLoad() {
	
	var dmOrgDetail = app.lookup("dmOrgDetail");
	
	var unitCode = dmOrgDetail.getValue("UNT_TASKWK_SE_CD");
	
    //if (unitCode != null && (unitCode == "U04" || unitCode == "U05" || unitCode == "U06")) {
        //util.Tab.setVisibleTabItem(app, "tab3", 2, true); // 2:행정정보시스템
    //}
    
    //if (unitCode != null && unitCode == "U09") {
        //util.Tab.setVisibleTabItem(app, "tab3", 3, true); // 3:이주배경청소년지원재단
    //}
    
	var cmb3 = app.lookup("cmb71");  // 기관 유형 콤보
	var cmb7 = app.lookup("cmb74");  // 시도 콤보
    var cmb8 = app.lookup("cmb46");  // 시군구 콤보
    
    if (cmb3.value == "2") {  // 시도
        cmb7.value = dmOrgDetail.getValue("CTPV_CD");
        cmb8.value = "0";
        cmb7.readOnly = false;
        cmb8.readOnly = true;
        
    } else if (cmb3.value == "3") {  // 시군구
        cmb7.value = "0";
        cmb8.value = dmOrgDetail.getValue("SGG_CD");
        cmb7.readOnly = true;
        cmb8.readOnly = false;
    
    } else {
        cmb7.value = "0";
        cmb8.value = "0";
        cmb7.readOnly = true;
        cmb8.readOnly = true;
    }
    
	// 센터현황작성여부 enable 셋팅
    //if (cmb3.value == "5" || cmb3.value == "8") {
        //if (unitCode == "U02" || unitCode == "U03" || unitCode == "U04" || unitCode == "U05" || unitCode == "U06") {
            //util.Control.setEnable(app, true, "rdb28");
            //onRdb28SelectionChange();
        //}
    //}
    
    
    if (ValueUtil.isNull(app.lookup("dmOrgDetail").getValue("CNTER_PRECON_WRT_YN"))) {
        app.lookup("dmOrgDetail").setValue("CNTER_PRECON_WRT_YN", "N");
    }
    
    app.lookup("ipb43").focus();
    
	util.Control.redraw(app, ["tab3"]);
}


function youthGuardianLoad() {
	
    var dmMemberInfo = app.lookup("dmMemberInfo");
    
	var dmFullFourteen = app.lookup("dmFullFourteen");
	var dmUserInfo = app.lookup("dmUserInfo");
	
	if (dmUserInfo.getValue("USER_TYPE") == "GUARDIAN") {
		app.lookup("grp59").visible = false;
	    app.lookup("grp53").visible = true;
	    
	} else {
		
		/*
		if ((!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) 
			&& (!ValueUtil.isNull(dmMemberInfo.getValue("RGN_CD")) || !ValueUtil.isNull(dmMemberInfo.getValue("WRD_TELNO")) || !ValueUtil.isNull(dmMemberInfo.getValue("MBL_TELNO")))) {
	
			if (Number(dmFullFourteen.getValue("fullFourteen")) < Number(dmMemberInfo.getValue("BRTH_YMD"))) {
	    		app.lookup("grp59").visible = true;
	    		app.lookup("grp53").visible = false;
	    	} else {
	    		app.lookup("grp59").visible = false;
	    		app.lookup("grp53").visible = true;
	    	}
	    	
	    } else if (!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) || !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
	    	app.lookup("grp59").visible = true;
	    	app.lookup("grp53").visible = false;
	    
	    } else {
	    	app.lookup("grp59").visible = false;
	    	app.lookup("grp53").visible = true;
	    }
	    */
	    
		var dti6 = app.lookup("dti10");
		
        //console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
        //console.log("dti6", dti6.value);
        
        if (dti6.value < dmFullFourteen.getValue("fullFourteen")) {  // 만 14세 이상
            util.Control.setVisible(app, false, ["grp59"]);
            util.Control.setVisible(app, true, ["grp53"]);
            dmMemberInfo.setValue("STTY_AGT_NM", "");
            dmMemberInfo.setValue("STTY_AGT_CTTPC_TELNO", "");
            fullFourteen = true;
        } else {  // 만 14세 미만
            util.Control.setVisible(app, false, ["grp53"]);
            util.Control.setVisible(app, true, ["grp59"]);
            dmMemberInfo.setValue("RGN_CD", "");
            dmMemberInfo.setValue("WRD_TELNO", "");
            dmMemberInfo.setValue("MBL_TELNO", "");
            fullFourteen = false;
            
            if (!ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM")) 
                && !ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
                util.Submit.send(app, "subSetGuardianPhoneAuth", function(pbSuccess) {
                	if (pbSuccess) {
                		var dmResult = app.lookup("dmResult");
                        dmResult.setValue("RESULT", "1");
                	}
                });
            }
        }
    
    }
	
	if (dmMemberInfo.getValue("EML_ADDR") != null && dmMemberInfo.getValue("EML_ADDR") != "") {
    	var tmpArr = dmMemberInfo.getValue("EML_ADDR").split("@");
    	app.lookup("ipb34").value = tmpArr[0];
    	app.lookup("ipb35").value = tmpArr[1];
    } else {
    	//app.lookup("opt83").value = "";
    }
    
    if (dmMemberInfo.getValue("RGN_CD") != null && dmMemberInfo.getValue("RGN_CD") != "") {
    	app.lookup("cmb37").value = dmMemberInfo.getValue("RGN_CD").substr(0, 2);
    	//onCmb12SelectionChange();
    }
    
    util.Control.redraw(app, ["tab2"]);
}


function workerLoad() {
	
	var initValue = app.getHostProperty("initValue");
	
    //console.log("initValue2", initValue);
    enfsnNoFromList = initValue == null ? "" : initValue["ENFSN_NO"];
    userIdFromList = initValue == null ? "" : initValue["USER_ID"];
    
    var btn6 = app.lookup("btn6");
    var btn5 = app.lookup("btn5");
    var btn24 = app.lookup("btn24");
    
    btn6.value = "수정";
    btn5.value = "비밀번호 변경";
    btn24.value = "비밀번호 변경";
    
    var btn17 = app.lookup("btn17");
    btn17.visible = true;
    
    var btn2 = app.lookup("btn2");  // 중복 확인
    btn2.visible = false;
    
    var ipb25 = app.lookup("ipb25");
    ipb25.readOnly = true;
    
    if (enfsnNoFromList != "") {  // 종사자 목록(관리)에서 처리되는 경우
        
        var dmEnfsnNo = app.lookup("dmEnfsnNo");
        dmEnfsnNo.setValue("enfsnNo", enfsnNoFromList);
        dmEnfsnNo.setValue("userId", userIdFromList);
        
        if (enfsnNoFromList == "0") {  // 종사자 등록일 경우
            btn6.value = "저장";
            btn5.value = "비밀번호 설정";
            btn24.value = "비밀번호 설정";
            btn2.visible = true;
            ipb25.readOnly = false;
            
            ipb25.focus();
            
            app.lookup("opt1").style.removeClass("require");
            app.lookup("opt31").style.removeClass("require");
            
        } else {
            if (initValue != null && initValue["USER_ID"] == "") {
                btn6.value = "수정";
                btn5.value = "비밀번호 설정";
                btn24.value = "비밀번호 설정";
                btn2.visible = true;
                ipb25.readOnly = false;
                
                ipb25.focus();
            } else {
                app.lookup("ipb2").focus();
            }
        }
        
        btn17.visible = false;
        app.lookup("btn3").visible = true;
    
    } else {  // 내 정보 수정에서 넘어온 경우
        var appheader = app.lookup("appheader");
        appheader.visible = true;
        
        ipb25.focus();
    }
    
    deleteCookie("userCreated");
    
    //var mse1 = app.lookup("mse1");
    
    /* 사용자 정의 패턴을 추가 */
    //mse1.addCustomPattern("k", /(\d){3,4}/);
    //mse1.mask = "000-k-0000"
    
    // 회원 가입 사용자 상태 코드 콤보
    //var cmb1 = app.lookup("cmb1");
    //var dataset1 = app.lookup("ds1");
    //cmb1.setItemSet(dataset1, {label: "label", value: "value"});
    
    //var dataset = app.lookup("ds5");
    
    // 기관 구분 콤보
    //var cmb2 = app.lookup("cmb2");
    //cmb2.setItemSet(dataset, {label: "label", value: "value"});
    //cmb2.setFilter("parent == 'root'");
    
    // 업무 구분 콤보
    //var cmb3 = app.lookup("cmb3");
    //cmb3.setItemSet(dataset, {label: "label", value: "value"});
    //cmb3.setFilter("parent == '1'");
    
    // 권한 설정 범위 콤보
    //var cmb4 = app.lookup("cmb4");
    //cmb4.setItemSet(dataset, {label: "label", value: "value"});
    //cmb4.setFilter("parent == '1'");
    
    //var grd1 = app.lookup("grd1");
    
    //grd1.addEventListener("click", function(e){
        //util.Msg.alert(app, "2");
        //var index = util.Grid.getIndex(app, "grd1");
        //util.Msg.alert(app, "index : " + index);
        
        //alert(e.target.tagName);
        //var $btn = $(e.target);
        //alert($btn.prop('tagName'));
        //var btn3 = app.lookup("btn3");
        //util.Msg.alert(app, "typeof btn3 : " + typeof btn3);
        //btn3.addEventListener("click", function(e){
            //btn3.value = "tomatoSystem";
            //alert(btn3.value);
        //});
        //console.log(e.control);
        //console.log(e.control.xhr.response) // response값 정상적으로 출력
    //});
    
    var initValue = "";
    
    util.Submit.send(app, "subOnload2", function(pbSuccess) {
        if (pbSuccess) {
            //dvRootMenu에 사용하는 업무단위 리스트 가져옴 - 종사자 추가 데이터 관련..
            //시스템별 겸직
            var dvRootMenu = app.lookup("dvRootMenu");
            var dsEffeSystem = app.lookup("dsEffeSystem");
            for(var i = 0; i < dvRootMenu.getRowCount(); i++){
                var unitCd = dvRootMenu.getRowData(i).UNT_TASKWK_SE_CD; // 단위업무구분코드
                if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06"){
                    var rowData = {
                        UNT_TASKWK_SE_CD : unitCd,
                        UNT_TASKWK_SE_NM : dvRootMenu.getRowData(i).TOP_MENU_NM
                    }
                    dsEffeSystem.addRowData(rowData);
                }
            }
//            if(dsEffeSystem.getRowCount() <= 0){
////                app.lookup("grp27").visible = false;
//            }

            enfsnInfoAddInfo();
        }});
    
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Control.redraw(app, ["opt9"]);
            
            app.lookup("cmnemailaddr3").dsDomain = app.lookup("dsEmailDomains");
            
            var newRowData = {
                "CMMNS_CD_VALUE_NM": "- 선택 -",
                "CMMNS_CD_VALUE": "",
            };
            app.lookup("dsJbpsSeCd").insertRowData(0, false, newRowData);
            app.lookup("dsYngbgsCmpnSeCd").insertRowData(0, false, newRowData);
            app.lookup("dsRtrmCsSeCd").insertRowData(0, false, newRowData);
            app.lookup("dsMajorSeCd").insertRowData(0, false, newRowData);
            app.lookup("dsLastAcbgSeCd").insertRowData(0, false, newRowData);
            var cmb15 = app.lookup("cmb15");
            cmb15.value = "0";
            
            //var comboBox_1 = app.lookup("cmb4");
            
            //var dsAddrArea = app.lookup("dsAddrArea");
            //var arr = dsAddrArea.getRowDataRanged();
            //console.log(arr);
            //for (var i=0; i < arr.length; i++) {
                //console.log(arr[i]["CTPV_SGG_CD"]);
                //comboBox_1.addItem(new cpr.controls.Item(
                    //(arr[i]["CTPV_NM"] + (arr[i]["SGG_NM"] != null && arr[i]["SGG_NM"].trim() != "" && arr[i]["SGG_NM"] != "*" ? " - " : "") + (arr[i]["SGG_NM"] == "*" ? "" : arr[i]["SGG_NM"])).trim(), arr[i]["SGG_CD"]
                //));
            //}
            
            var dmUserInfo = app.lookup("dmUserInfo");
            
            if (dmUserInfo.getValue("PERSONAL_INFO_RIGHTS") == "1") {
                
                subWorker();
                
            } else {
                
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
                    if (!ValueUtil.isNull(returnValue) && returnValue) {
                        if (returnValue == "1") {
                            //util.Msg.alert(app, "성공");
                            
                            subWorker();
                            
                        }
                       
                    } else {
                        // 마이페이지 화면을 닫는다
                        util.closeSelectMainMenu(app);
                    }
                           
                }, initValue, {
                    headerVisible : false
                }, "msg-pop");
                
            }   
        }
    });

}

function subWorker() {
    
    //var grp4 = app.lookup("grp4");
    //grp4.visible = false;
    
    var grp6 = app.lookup("grp6");
    grp6.visible = true;
    
    util.Submit.send(app, "subWorker", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Control.redraw(app, ["grp7", "cmnemailaddr3"]);
            
            var dmWorker = app.lookup("dmWorker");

            // 종사자 등록일 경우
            if (enfsnNoFromList == "0") {
                app.lookup("grpCont8").visible = true;
                
            // 전용 가입인 경우
            } else if (dmWorker.getValue("PRVUSE_JOIN_SCRIN_YN") == "Y") {
                app.lookup("grpCont9").visible = true;
                onRdb1SelectionChange(null, dmWorker.getValue("OGDP_INST_NO"));
                
            // 일반 가입인 경우
            } else {
                app.lookup("tab1").visible = true;
                dmWorker.setValue("PRVUSE_JOIN_SCRIN_YN", "N");
                onCmb15SelectionChange2(null, dmWorker.getValue("OGDP_INST_NO"));
            }
            
            
            //if (dmWorker != null && dmWorker.getValue("RGN_CD") != null && dmWorker.getValue("RGN_CD") != "") {
                //comboBox_1.value = dmWorker.getValue("RGN_CD");
                //enfsnNo = dmWorker.getValue("ENFSN_NO");
            //}
            if (dmWorker != null) {
                enfsnNo = dmWorker.getValue("ENFSN_NO");
                
		        var dmEnfsnNo = app.lookup("dmEnfsnNo");
		        dmEnfsnNo.setValue("INDV_IDNTFC_NO", dmWorker.getValue("INDV_IDNTFC_NO"));
            }
            
            atfino = dmWorker.getValue("ATFINO");
            
            var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
            cmnsinglefileupload2.setAppProperty("atfino", atfino);
            cmnsinglefileupload2.setAppProperty("atcmflClNm", "서명사진");
            cmnsinglefileupload2.callAppMethod("getFiles");
            
            var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
            cmnsinglefileupload4.setAppProperty("atfino", atfino);
            cmnsinglefileupload4.setAppProperty("atcmflClNm", "서명사진");
            cmnsinglefileupload4.callAppMethod("getFiles");
            
            //var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
            //cmnsinglefileupload3.setAppProperty("atfino", atfino);
            //cmnsinglefileupload3.setAppProperty("atcmflClNm", "증명사진");
            //cmnsinglefileupload3.callAppMethod("getFiles");
            
            //var cmnsinglefileupload5 = app.lookup("cmnsinglefileupload5");
            //cmnsinglefileupload5.setAppProperty("atfino", atfino);
            //cmnsinglefileupload5.setAppProperty("atcmflClNm", "증명사진");
            //cmnsinglefileupload5.callAppMethod("getFiles");
                                               
            var untTaskwkSeCd = dmWorker.getValue("UNT_TASKWK_SE_CD");
            var ipb31 = app.lookup("ipb31");  // 깃플챗 아이디
            var opt58 = app.lookup("opt58");
            if (untTaskwkSeCd == "U11") {
                ipb31.readOnly = false;
                ipb31.visible = true;
                opt58.visible = true;
            } else {
                //ipb31.value = "";
                ipb31.readOnly = true;
                ipb31.visible = false;
                opt58.visible = false;
            }
        }
    });
}

function enfsnInfoAddInfo(){
    console.log("dmEnfsnNo = ", app.lookup("dmEnfsnNo").getDatas());
    util.Submit.send(app, "subSelectEnfsn", function(pbSuccess) {
        if (pbSuccess) {
            // 종사자 추가 정보 조회
            var dsEffeSystem = app.lookup("dsEffeSystem"); // 권한이 있는 단위시스템 List
            var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo"); // 추가 정보가 있는 단위시스템 List
            for(var i = 0; i < dsEffeSystem.getRowCount(); i++){
                var untCd = dsEffeSystem.getValue(i, "UNT_TASKWK_SE_CD");
                var existYn = false;
                for(var j = 0; j < dsCnterEnfsnInfo.getRowCount(); j++){
                    if(untCd == dsCnterEnfsnInfo.getValue(j, "CNTER_PRECON_UNT_TASKWK_SE_CD")){
                        existYn = true;
                    }
                }
                if(!existYn){
                    if(enfsnNo == ""){
                        enfsnNo  = util.Auth.getUserInfo(app, "ENFSN_NO");              // 지역코드
                    }
                    var rowData = {"ENFSN_NO" : enfsnNo, "CNTER_PRECON_UNT_TASKWK_SE_CD" : untCd}
                    dsCnterEnfsnInfo.addRowData(rowData);
                }
            }
            tabVisible();
            //app.lookup("rdb8").selectItem(0);
            
        }
    });
}


/*
 * 종사자 관련 테이블에 filter 셋팅
 */
function datasetFilter(){
    var untTaskwk = app.lookup("rdb8").value; // 선택된 단위 시스템
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    dsCnterEnfsnInfo.clearFilter();
    dsCnterEnfsnInfo.setFilter("CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untTaskwk + "'");
    app.lookup("dsCnterEnfsnCerti").setFilter("CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untTaskwk + "'");
    app.lookup("dsCnterEnfsnTrnngEdu").setFilter("CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untTaskwk + "'");
    app.lookup("dsCnterEnfsnYngbgsPrvateCerti").setFilter("CNTER_PRECON_UNT_TASKWK_SE_CD == '" + untTaskwk + "'");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    
    // 직위 ~ 최종학력까지의 정보는 기존 데이터가 없는 경우 copy 
    var columns = ["JBPS_SE_CD","JBPS_ETC_CN","YNGBGS_CMPN_SE_CD","RTRM_CS_SE_CD","RTRM_CS_ETC_CN","LABOR_SHAPE_SE_CD"
        ,"ENFSN_WORK_SHAPE_SE_CD","FTE_YN","FT_YN","CTS_INST_NM","CTS_INST_JBPS_NM","EMPMN_INFO_MAJOR_SE_CD"
        ,"EMPMN_INFO_MAJOR_SE_ETC_CN","SUBJCT_NM","LAST_ACBG_SE_CD"];
    for(var i = 0; i < columns.length; i++){
        if(dsCnterEnfsnInfo.getValue(0, columns[i]) == ""){
            dsCnterEnfsnInfo.setValue(0, columns[i], dmCnterEnfsnInfo.getValue(columns[i]));
        }
    }        
    app.lookup("dsCnterEnfsnInfo").copyToDataMap(dmCnterEnfsnInfo, 0);
    
    // 콤보박스 redraw
    for(var i = 28; i <= 32 ; i++){
        var cmbId = "cmb"+i;
        app.lookup(cmbId).redraw();
    }
    
    // radio redraw
    for(var i = 3; i <= 7 ; i++){
        var rdbId = "rdb"+i;
        app.lookup(rdbId).redraw();
    }
    
    // input redraw
    for(var i = 18; i <= 24 ; i++){
        var ipbId = "ipb"+i;
        if(i != 20){
            app.lookup(ipbId).redraw();    
        }
    }
    app.lookup("dti22").redraw();
    app.lookup("dti24").redraw();
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb3Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb3 = e.control;
    
    //alert(ipb3.displayText);
    if (ipb3.displayText != null && ipb3.displayText.trim() != "") {
        ipb3.value = util.Validator.phoneFormatter(ipb3.displayText, 1);
    }
}



/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    // 기관 구분 콤보
    //var cmb2 = app.lookup("cmb2");
    //var cmb2Value = cmb2.getSelection()[0].label;
    //var cmb2Value = cmb2.label;
    
    // 업무 구분 콤보
    //var cmb3 = app.lookup("cmb3");
    //var cmb3Value = cmb3.getSelection()[0].label;
    //var cmb3Value = cmb3.label;

    // 권한 설정 범위 콤보
    //var cmb4 = app.lookup("cmb4");
    //var cmb4Value = cmb4.getSelection()[0].label;
    
    // 조직 업무 내용 세팅
    /*
    if (cmb2Value != "" && cmb3Value != "") { 
        var txa1 = app.lookup("txa1");
        var txa1Value = txa1.value;
        if (txa1Value != null && txa1Value != "") {
            txa1Value = txa1Value + "\n";
            txa1.value = txa1Value + cmb2Value + " - " + cmb3Value;
        } else {
            txa1.value = cmb2Value + " - " + cmb3Value;
        }
    }
    */
    
    //var ds4 = app.lookup("ds4");
    // 신규행 추가시에도, 추가한 신규 Row를 반환합니다.
    // 아래는 2번째 행 뒤에 신규행을 추가하도록 하였습니다.
    //var addedRow = ds4.addRow();
    // 신규Row에도 바로 접근하여 원하는 값을 설정할 수 있습니다.
    //var newRowData = {"org": cmb2Value, "work": cmb3Value, "right": cmb4Value};
    //addedRow.setRowData(newRowData);
    // 물론 insertRow 외에도 addRow, addRowData, pushRowData, insertRowData 도 
    // 위와 같이 Row를 반환합니다.

    //var grd1 = app.lookup("grd1");
    //grd1.redraw();
    //grd1.clearSelection();
}


/*
 * "등록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn2 = e.control;
    
    // 소속 기관 콤보
    //var cmb2 = app.lookup("cmb2");
    //var cmb2Value = cmb2.getSelection()[0].label;
    //var cmb2Value = cmb2.label;
    
    // 해당 업무 콤보
    //var cmb3 = app.lookup("cmb3");
    //var cmb3Value = cmb3.getSelection()[0].label;
    //var cmb3Value = cmb3.label;

    // 조직 업무 내용 세팅
    /*
    if (cmb2Value != "" && cmb3Value != "") { 
        var txa1 = app.lookup("txa1");
        var txa1Value = txa1.value;
        if (txa1Value != null && txa1Value != "") {
            txa1Value = txa1Value + "\n";
            txa1.value = txa1Value + cmb2Value + " - " + cmb3Value;
        } else {
            txa1.value = cmb2Value + " - " + cmb3Value;
        }
    }
    */
    
    //var ds4 = app.lookup("ds4");
    // 신규행 추가시에도, 추가한 신규 Row를 반환합니다.
    // 아래는 2번째 행 뒤에 신규행을 추가하도록 하였습니다.
    //var addedRow = ds4.addRow();
    // 신규Row에도 바로 접근하여 원하는 값을 설정할 수 있습니다.
    //var newRowData = {"org": cmb2Value, "work": cmb3Value};
    //addedRow.setRowData(newRowData);
    // 물론 insertRow 외에도 addRow, addRowData, pushRowData, insertRowData 도 
    // 위와 같이 Row를 반환합니다.

    //var grd1 = app.lookup("grd1");
    //grd1.redraw();
    //grd1.clearSelection();
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    //var cmb2 = e.control;
    //var cmb2 = app.lookup("cmb2");

    //var dataset = app.lookup("ds5");
    
    //alert(cmb2.value);
    
    // 업무 구분 콤보
    //var cmb3 = app.lookup("cmb3");
    //cmb3.setItemSet(dataset, {label: "name", value: "value"});
    //cmb3.clearFilter();
    //cmb3.clearSelection();
    //cmb3.setFilter("parent == '" + cmb2.value + "'");
    
    // 권한 설정 범위 콤보
    //var cmb4 = app.lookup("cmb4");
    //cmb4.clearFilter();
    //cmb4.clearSelection();
    //cmb4.setFilter("parent == '1'");  
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb3SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    //var cmb3 = e.control;
    //var cmb3 = app.lookup("cmb3");
    
    // 권한 설정 범위 콤보
    //var cmb4 = app.lookup("cmb4");
    //cmb4.clearFilter();
    //cmb4.clearSelection();
    //cmb4.setFilter("parent == '" + cmb3.value + "'"); 
}



/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb12ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb12 = e.control;

}


/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb7ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb7 = e.control;
    
}


/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb6ValueChange(/* cpr.events.CValueChangeEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb6 = e.control;

}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb12Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb12 = e.control;

    if (ipb12.displayText != null && ipb12.displayText.trim() != "") {
        ipb12.value = util.Validator.phoneFormatter(ipb12.displayText, 1);
    }   
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb7Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb7 = e.control;

    if (ipb7.displayText != null && ipb7.displayText.trim() != "") {
        ipb7.value = util.Validator.phoneFormatter(ipb7.displayText, 1);
    }   
}


/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트.
 */
function onIpb6Keyup(/* cpr.events.CKeyboardEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb6 = e.control;

    if (ipb6.displayText != null && ipb6.displayText.trim() != "") {
        ipb6.value = util.Validator.phoneFormatter(ipb6.displayText, 1);
    }   
}



/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb5Blur(/* cpr.events.CFocusEvent */ e){
    /** 
     * @type cpr.controls.InputBox
     */
    var ipb5 = e.control;
    
    var email = ipb5.value;
    //alert(email);
    
    // 값을 입력안한경우는 아예 체크를 하지 않는다. 
    if (email == null || email == '' || email == 'undefined') { 
        return;
    } 
    
    // 이메일 유효성 검사 
    if (! email_check(email)) { 
        util.Msg.alert(app, "잘못된 형식의 이메일 주소입니다."); 
        //$(this).focus(); 
        return false; 
    }

}

function email_check( email ) { 
    var regex=/([\w-\.]+)@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.)|(([\w-]+\.)+))([a-zA-Z]{2,4}|[0-9]{1,3})(\]?)$/; 
    return (email != null && email != '' && email != 'undefined' && regex.test(email)); 
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click2(e){
    var btn1 = e.control;
    
    util.Submit.send(app, "subCheck", function(pbSuccess) {
        if (pbSuccess) {
            
            var subCheck = app.lookup("subCheck");
            //var appId = subCheck.getMetadata("uri");
            var msg = subCheck.getMetadata("msg");
                        
            if (msg != null) {
                util.Msg.alert(app, msg);
            } else {
                //var grp4 = app.lookup("grp4");
                //grp4.visible = false;
                
                var grp6 = app.lookup("grp6");
                grp6.visible = true;
            }
            
        }
    });
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click3(e){
    var btn1 = e.control;
    
}

/*
 * "확인" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click4(e){
    var btn1 = e.control;
    
    util.Submit.send(app, "subCheck", function(pbSuccess) {
        if (pbSuccess) {
            
            var subCheck = app.lookup("subCheck");
            //var appId = subCheck.getMetadata("uri");
            var msg = subCheck.getMetadata("msg");
                        
            if (msg != null) {
                util.Msg.alert(app, msg);
            } else {
                //var grp4 = app.lookup("grp4");
                //grp4.visible = false;
                
                var grp6 = app.lookup("grp6");
                grp6.visible = true;
            }
            
        }
    });
}


/*
 * "단위 시스템 입력" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
    var btn6 = e.control;
    
    var dsWorkerUnitSystem = app.lookup("dsWorkerUnitSystem");
    var rowDatas = dsWorkerUnitSystem.getRowDataRanged();
    //console.log("rowDatas 2", rowDatas);
    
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
                    "OGDP_DEPT_CD" : tmpArr[5],
                    "JBPS_NM" : tmpArr[6],
                    "ISTDR_YN" : tmpArr[7],
                    "JNCMP_YMD" : tmpArr[8],
                    "RETIRE_YMD" : tmpArr[9]
                };
                
                dsWorkerUnitSystem.addRowData(rowData);
            }
            
            dsWorkerUnitSystem.commit();
        }
    
    }, {"rowDatas" : rowDatas});
    
}


/*
 * "비밀번호 찾기" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click2(e){
    var btn4 = e.control;
    
    //util.openMainMenu(app, "app/itgcms/sysmgmt/05_user/FindPassword.clx", "비밓번호 찾기", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        //pcEmb.ready(function() {
            //pcEmb.setAppProperties({
                //"type": "CREATE"
            //});
        //})        
    //});
    
    
    var rrno = ""; // 주민등록번호
    var mblTelno = "";  // 휴대전화번호
    var emlAddr = "";  // 이메일 주소

    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/FindPassword", "비밀번호 찾기", 700, 500, function(e) {
        
        var dialog = e.control;
        
        if (dialog.returnValue != null && dialog.returnValue.indexOf("|") > -1) {
            
            var tmpArr = dialog.returnValue.split("|");
            
        }

    }, {"RRNO" : rrno, "MBL_TELNO_ENCPT" : mblTelno, "EML_ADDR_ENCPT" : emlAddr});
    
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
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            /*
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            // 지역 구분 코드
            var cmb4 = app.lookup("cmb4");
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
            */
        }
    });
    
}


function testf1() {
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    var atfino1 = cmnsinglefileupload2.getAppProperty("atfino");
    if (atfino1 != null && atfino1 != "") {
        atfino = atfino1;
        //console.log("atfino1", atfino);
        //var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
        //cmnsinglefileupload3.setAppProperty("atfino", atfino);
    }

    var cmnsinglefileupload4 = app.lookup("cmnsinglefileupload4");
    cmnsinglefileupload4.setAppProperty("atfino", atfino);
    cmnsinglefileupload4.setAppProperty("atcmflClNm", "서명사진");
    cmnsinglefileupload4.callAppMethod("getFiles");
    
    //var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    //cmnsinglefileupload3.setAppProperty("atcmflClNm", "증명사진");
    //cmnsinglefileupload3.callAppMethod("send", testf2);
    
    //test1 = true;
    
    //if (test1 && test2) {
        saveWorker();
    //}
}

function testf2() {
    //var cmnsinglefileupload3 = app.lookup("cmnsinglefileupload3");
    //var atfino1 = cmnsinglefileupload3.getAppProperty("atfino");
    //if (atfino1 != null && atfino1 != "") {
        //atfino = atfino1;
    //}
    //console.log("atfino2", atfino);

    //var cmnsinglefileupload5 = app.lookup("cmnsinglefileupload5");
    //cmnsinglefileupload5.setAppProperty("atfino", atfino);
    //cmnsinglefileupload5.setAppProperty("atcmflClNm", "증명사진");
    //cmnsinglefileupload5.callAppMethod("getFiles");
    
    //test2 = true;
    
    //if (test1 && test2) {
        //saveWorker();
        //util.Msg.alert(app, "1");
    //}
}

/*
 * "수정" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click3(e){
    var btn2 = e.control;
    
    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
    cmnsinglefileupload2.setAppProperty("atcmflClNm", "서명사진");
    cmnsinglefileupload2.callAppMethod("send", testf1);
    
    
}

function saveWorker() {
    
    var dmWorker = app.lookup("dmWorker");
    
    dmWorker.setValue("ATFINO", atfino);
    
    //console.log("email", dmWorker.getValue("EML_ADDR_ENCPT"));
    // 추가정보 5개 시스템에 대한 validation 체크
    var dsEffeSystem = app.lookup("dsEffeSystem");
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    var columns = dsCnterEnfsnInfo.getColumnNames();
    
    for (var l = 0; l < columns.length; l++) {
        dsCnterEnfsnInfo.setValue(0, columns[l], dmCnterEnfsnInfo.getValue(columns[l]));
    }
    
    if (dsEffeSystem.getRowCount() > 0) { // 추가정보 5개 시스템에 권한이 있는 경우
        
        dsCnterEnfsnInfo.clearFilter();
        var validation = false;
        
        for (var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++) {
            for (var j = 0; j < columns.length; j++) {
                if (columns[j] != "ENFSN_NO" && columns[j] != "CNTER_PRECON_UNT_TASKWK_SE_CD") {
                    if (dsCnterEnfsnInfo.getValue(i, columns[j]) != "") { // 사용자가 입력한 데이터가 있음
                        validation = true;
                    }
                }
            }
            
            if (validation) {
                if(dsCnterEnfsnInfo.getValue(i, "FTE_YN") == "" || dsCnterEnfsnInfo.getValue(i, "FT_YN") == "" ){
                    var untTaskWkNm = ""; // 단위업무시스템 명
                    for(var k = 0; k < dsEffeSystem.getRowCount(); k++){
                        if(dsCnterEnfsnInfo.getValue(i, "CNTER_PRECON_UNT_TASKWK_SE_CD") == dsEffeSystem.getValue(k, "UNT_TASKWK_SE_CD")){
                            untTaskWkNm = dsEffeSystem.getValue(k, "UNT_TASKWK_SE_NM");
                            validation = false;
                            var alertMsg = untTaskWkNm+"의 상근여부와 전임여부를 선택하세요."
                            util.Msg.alert(app, alertMsg);
                            return;
                        }
                    }
                } else {
                    validation = false;
                }
            } else {
                dsCnterEnfsnInfo.deleteRow(i);
            }
        }
    }
    datasetFilter();
    // 추가정보 5개 시스템에 대한 validation 체크 끝
    
    //for(var i = 0; i < app.lookup("dsCnterEnfsnInfo").getRowCount(); i++){
        //console.log(app.lookup("dsCnterEnfsnInfo").getRowData(i));    
    //}
    
    var subSave = app.lookup("subSave");
    if (app.lookup("btn6").value == "저장") {
        subSave.action = "/isry/itgcm/sysmgmt/userjoin/saveWorker.do";
    }
    
    //console.log("PRVUSE_JOIN_SCRIN_YN", dmWorker.getValue("PRVUSE_JOIN_SCRIN_YN"));
    //console.log("OGDP_DEPT_CD", dmWorker.getValue("OGDP_DEPT_CD"));
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            //var subCheck = app.lookup("subCheck");
            //var appId = subCheck.getMetadata("uri");
            //var msg = subCheck.getMetadata("msg");
            
            //if (msg != null) {
                //alert(msg);
            //} else {

            var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
            
            //alert(dmMemberInfoCheck.getValue("resultStr"));
            
            if (dmMemberInfoCheck != null && dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
            } else {

                //var grp4 = app.lookup("grp4");
                //grp4.visible = false;
                
                var grp6 = app.lookup("grp6");
                grp6.visible = true;
                
                if (app.lookup("btn6").value == "저장") {
                    util.Msg.alert(app, "저장되었습니다.");
                } else {
                    util.Msg.alert(app, "수정되었습니다.");
                }
                
                test1 = false;
                test2 = false;
            }
        }
    });
}



/*
 * "수정" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(e){
    var btn6 = e.control;

    //var memberType = util.Auth.getUserInfo(app, "MEMBER_TYPE");
    var dmUserInfo = app.lookup("dmUserInfo");
	var userType = dmUserInfo.getValue("USER_TYPE");
	//console.log("memberType", memberType);
	
    //if (memberType == "기관") {
    if (userType == "INSTITUTE") {
    	
    	var dmOrgDetail = app.lookup("dmOrgDetail");
    	
    	var ipb53 = app.lookup("ipb91");  // 사용자 아이디
		
		var ipb49 = app.lookup("ipb43");  // 비밀번호
		var ipb33 = app.lookup("ipb44");  // 비밀번호 확인
		
		if ((!ValueUtil.isNull(ipb53.value) && ipb53.readOnly == false) || 
			(!ValueUtil.isNull(ipb49.value) || !ValueUtil.isNull(ipb33.value))) {
			
		    if (ipb49.value == null || ipb49.value == "") {
		        util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
		        return;
		    }
		    if (ipb33.value == null || ipb33.value == "") {
		        util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
		        return;
		    }
		    if (ipb49.value != ipb33.value) {
		        util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
		        return;
		    }
		    
		    //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
		    
		    //if (!regExpPassword.test(ipb49.value)) {
		        //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
		        //return;
		    //}
	    }
	    
	    if (ValueUtil.isNull(dmOrgDetail.getValue("INST_NM"))) {
			util.Msg.alert(app, "기관명을 입력해주시기 바랍니다.");
			return;
		}
		
	    if (ValueUtil.isNull(dmOrgDetail.getValue("INST_TYPE_SE_CD"))) {
			util.Msg.alert(app, "기관 유형을 입력해주시기 바랍니다.");
			return;
		}
		
	    if (
	    	ValueUtil.isNull(dmOrgDetail.getValue("RGN_CD")) ||
		    ValueUtil.isNull(dmOrgDetail.getValue("CTPV_LINK_PBADMS_RGN_CD")) ||
			ValueUtil.isNull(dmOrgDetail.getValue("SGG_LINK_PBADMS_RGN_CD")) ||
			ValueUtil.isNull(dmOrgDetail.getValue("EMD_LINK_PBADMS_RGN_CD"))
		) {
			if (ValueUtil.isNull(dmOrgDetail.getValue("BPLC_ZIP"))) {
				util.Msg.alert(app, "사업장 주소를 입력해주시기 바랍니다.");
			} else {
				util.Msg.alert(app, "누락된 주소 정보가 있습니다.\n사업장 주소를 재입력해주시기 바랍니다.");
			}
			return;
		}
		
		
	    if (ValueUtil.isNull(dmOrgDetail.getValue("RPRSV_NM_ENCPT"))) {
			util.Msg.alert(app, "대표자명을 입력해주시기 바랍니다.");
			return;
		}
		
	    if (ValueUtil.isNull(dmOrgDetail.getValue("RPRS_TELNO"))) {
			util.Msg.alert(app, "대표 전화번호를 입력해주시기 바랍니다.");
			return;
		}
		
		util.Submit.send(app, "subSaveInstitute", function(pbSuccess) {
			if (pbSuccess) {
			    util.Msg.alert(app, "수정되었습니다.");
			}
		});
		
    	
    //} else if (memberType == "청소년" || memberType == "보호자") {
    } else if (userType == "YOUTH" || userType == "GUARDIAN") {
    
    	
		var dmMemberInfo = app.lookup("dmMemberInfo");
		
		if (!ValueUtil.isNull(app.lookup("ipb34").value) && !ValueUtil.isNull(app.lookup("ipb35").value)) {
			dmMemberInfo.setValue("EML_ADDR", app.lookup("ipb34").value + "@" + app.lookup("ipb35").value);
		}
		
		var ipb53 = app.lookup("ipb53");  // 사용자 아이디
		
		//if (ipb53.readOnly == false && !ValueUtil.isNull(ipb53.value) && opt1.value != "사용 가능") {
			//util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
			//return;
		//}
		
		var ipb52 = app.lookup("ipb52");  // 성명
		if (ipb52.value == null || ipb52.value.trim() == "") {
			util.Msg.alert(app, "성명을 입력해주시기 바랍니다.");
			return;
		}
		
		var ipb49 = app.lookup("ipb49");  // 비밀번호
		var ipb33 = app.lookup("ipb33");  // 비밀번호 확인
		
		if ((!ValueUtil.isNull(ipb53.value) && ipb53.readOnly == false) || 
			(!ValueUtil.isNull(ipb49.value) || !ValueUtil.isNull(ipb33.value))) {
			
		    if (ipb49.value == null || ipb49.value == "") {
		        util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
		        return;
		    }
		    if (ipb33.value == null || ipb33.value == "") {
		        util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
		        return;
		    }
		    if (ipb49.value != ipb33.value) {
		        util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
		        return;
		    }
		    
		    //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
		    
		    //if (!regExpPassword.test(ipb49.value)) {
		        //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
		        //return;
		    //}
	    }
	    
		var dti10 = app.lookup("dti10");  // 생년월일
		if (dti10.value == null || dti10.value.trim() == "") {
			util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
			return;
		}
		
		var rdb12 = app.lookup("rdb12");  // 성별
		if (rdb12.value == null || rdb12.value.trim() == "") {
			util.Msg.alert(app, "성별을 입력해주시기 바랍니다.");
			return;
		}
		
		if (userType == "YOUTH" && !fullFourteen) {
		    if (ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_NM"))) {
		        util.Msg.alert(app, "보호자 성명을 입력해주시기 바랍니다.");
		        return;
		    }
	        if (ValueUtil.isNull(dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO"))) {
	            util.Msg.alert(app, "보호자 휴대전화 번호를 입력해주시기 바랍니다.");
	            return;
	        }
	        var dmResult = app.lookup("dmResult");
	        if (dmResult.getValue("RESULT") != "1") {
	            util.Msg.alert(app, "보호자 휴대전화 인증을 실행해주시기 바랍니다.");
	            return;
	        }
		}
		
		util.Submit.send(app, "subSaveYouthGuardian", function(pbSuccess) {
			if (pbSuccess) {
			    util.Msg.alert(app, "수정되었습니다.");
			}
		});
	
	
	
	
    } else {  // 종사자
        
	    var dmWorker = app.lookup("dmWorker");
	    
        if (dmWorker.getValue("PRVUSE_JOIN_SCRIN_YN") == "Y" && ValueUtil.isNull(app.lookup("rdb1").value)) {
            util.Msg.alert(app, "상단의 종사자 전용 구분을 선택해주시기 바랍니다.");
            return;
        }
        
	    var userCreated = getCookie("userCreated") == "1" ? true : false;
	    
	    if (enfsnNoFromList == "0" && dmWorker.getValue("USER_ID") != null && dmWorker.getValue("USER_ID") != "" && userCreated == false) {
	        util.Msg.alert(app, "비밀번호를 먼저 설정해주시기 바랍니다.");
	        return;
	    }
        
	    var cmnsinglefileupload2 = app.lookup("cmnsinglefileupload2");
	    cmnsinglefileupload2.setAppProperty("atcmflClNm", "서명사진");
	    cmnsinglefileupload2.callAppMethod("send", testf1);
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb15SelectionChange2(e, val){
    //var cmb15 = e.control;
    
    var cmb15 = app.lookup("cmb15");
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", cmb15.value);
    
    var ipb31 = app.lookup("ipb31");  // 깃플챗 아이디
    var opt58 = app.lookup("opt58");
    if (cmb15.value == "U11") {
        ipb31.readOnly = false;
        ipb31.visible = true;
        opt58.visible = true;
    } else {
        //ipb31.value = "";
        ipb31.readOnly = true;
        ipb31.visible = false;
        opt58.visible = false;
    }
    
    util.Submit.send(app, "subUnitSystemOrganization", function(pbSuccess) {
        if (pbSuccess) {

            var dsOrganization = app.lookup("dsOrganization");
            
            dsOrganization.clearFilter();
            
            if (val != null && val != "") {
                var cnt = dsOrganization.getConditionalRowCount("INST_NO == " + val);
                if (val != "0" && cnt == 0) {
                    val = null;
                }
            } else {
                val = null;
            }
            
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
            var arrTmp = new Array();
            for (var i = 0; i < rowDatas.length; i++) {
                if (arrTmp.indexOf(rowDatas[i]["ENG_CTPV_NM"]) == -1) {
                    var newRowData = {"CTPV_NM": rowDatas[i]["CTPV_NM"], "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]};
                    dsOrgRegionSido.pushRowData(newRowData);
                    dsOrgRegionSido.commit();
                    arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                }
            }
    
            var cmb2 = app.lookup("cmb16");
            cmb2.value = "";
            var cmb3 = app.lookup("cmb17");
            cmb3.value = "";
            var cmb4 = app.lookup("cmb18");
            cmb4.value = val == null ? "" : val;
            if (val != null) {
                var dmWorker = app.lookup("dmWorker");
                onCmb18SelectionChange2(null, dmWorker.getValue("OGDP_DEPT_CD"));
            }
            
            util.Control.redraw(app, ["cmb16", "cmb17", "cmb18"]);
        }
    });
    app.lookup("rdb8").value = cmb15.value; 
    util.Control.redraw(app, ["rdb8"]);
    tabVisible();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb16SelectionChange2(e){
    var cmb16 = e.control;
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb16.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {"SGG_CD": rowDatas[i]["SGG_CD"], "SGG_NM": rowDatas[i]["SGG_NM"]};
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb3 = app.lookup("cmb17");
    cmb3.value = "";
    var cmb4 = app.lookup("cmb18");
    cmb4.value = "";
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb16.value != null && cmb16.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");
    //}
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("dmWorker").getValue("UNT_TASKWK_SE_CD"));
    dmListParam.setValue("engCtpvNm", cmb16.value);
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb17"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb17SelectionChange(e){
    var cmb17 = e.control;
    
    var cmb18 = app.lookup("cmb18");
    cmb18.value = "";
    
    var cmb16 = app.lookup("cmb16");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    dmListParam.setValue("unitSystem", app.lookup("dmWorker").getValue("UNT_TASKWK_SE_CD"));
    
    if (cmb17.value != null && cmb17.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb17.value);
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
    
    } else if (cmb16.value != null && cmb16.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");

        dmListParam.setValue("engCtpvNm", cmb16.value);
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
function onCmb18SelectionChange2(e, val){
    //var cmb18 = e.control;
    //setDept(e.control.value, 'cmb19', 'ipb3');
    setDept(app.lookup("cmb18").value, 'cmb19', 'ipb3');
    
//    var cmb18 = app.lookup("cmb18");
//    // 기관을 선택할 때 해당 부서 목록을 가져온다.
//    var dmOrgCode = app.lookup("dmOrg");
//    dmOrgCode.setValue("orgCode", cmb18.value);
//    
//    var dsOrgDept = app.lookup("dsOrgDept");
//            
//    dsOrgDept.clearData();
//    
//    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
//        if (pbSuccess) {
//            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
//            var newRowData = {
//                "INST_CD": cmb18.value,
//                "DEPT_CD": "000",
//                "DEPT_NM": "- 기타 (직접입력) -"
//            };
//            insertRow.setRowData(newRowData);
//            
//            var cnt = dsOrgDept.getConditionalRowCount("DEPT_CD == '" + val + "'");
//            if (val != "0" && cnt == 0) {
//                val = null;
//            }
//            
//            var cmb19 = app.lookup("cmb19");
//            cmb19.value = val == null ? "" : val;
//            //console.log("deptVal", val);
//        }
//    });
    tabVisible();
}

/*
 * "등록" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    var dmEducation = app.lookup("dmEducation");
    if (dmEducation.getValue("SCHL_NM") == null || dmEducation.getValue("SCHL_NM") == "") {
        util.Msg.alert(app, "학교명을 입력해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("ACBG_SE_CD") == null || dmEducation.getValue("ACBG_SE_CD") == "") {
        util.Msg.alert(app, "학력구분을 선택해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("GRDTN_STTS_SE_CD") == null || dmEducation.getValue("GRDTN_STTS_SE_CD") == "") {
        util.Msg.alert(app, "졸업상태를 선택해주시기 바랍니다.");
        return;
    }
    if (dmEducation.getValue("MTCLTN_YM") == null || dmEducation.getValue("MTCLTN_YM") == "") {
        util.Msg.alert(app, "입학년월을 입력해주시기 바랍니다.");
        return;
    }
    if (!checkDate()) {
        return;
    }
    var dsEducation = app.lookup("dsEducation");
    var dmWorker = app.lookup("dmWorker");
    
    dmEducation.setValue("ENFSN_NO", dmWorker.getValue("ENFSN_NO"));
    dmEducation.setValue("DEL_YN", "N");
    
    //console.log("dmEducation", dmEducation.getDatas());
    
    var mngSn = dmEducation.getValue("MNG_SN");
    var checkCnt = dsEducation.getConditionalRowCount("MNG_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsEducation.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsEducation.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmEducation.getDatas());
    } else {
        var maxMngSn = dsEducation.getConditionalMax(null, "MNG_SN");
        //console.log("maxMngSn", maxMngSn);
        dmEducation.setValue("MNG_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsEducation.insertRowData(0, false, dmEducation.getDatas());
    }
    dsEducation.commit();
    dmEducation.clear();
    util.Control.redraw(app, ["grp5"]);
    
    var btn8 = app.lookup("btn8");
    btn8.value = "등록";
}

/*
 * "초기화" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(e){
    var btn7 = e.control;
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.reset();
    
    var dsEducation = app.lookup("dsEducation");
    dsEducation.commit();
    
    util.Control.redraw(app, ["grp5"]);
}

/*
 * "수정" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var dsEducation = app.lookup("dsEducation");
    var grd2 = app.lookup("grd2");
    
    var dmEducation = app.lookup("dmEducation");
    dmEducation.build(dsEducation.getRowData(grd2.getSelectedRowIndex()));
    dsEducation.commit();
    dsEducation.setRowState(grd2.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp5"]);
    
    var btn8 = app.lookup("btn8");
    btn8.value = "저장";
}

/*
 * "삭제" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e){
    var btn4 = e.control;
    var dsEducation = app.lookup("dsEducation");
    var grd2 = app.lookup("grd2");
    var checkedRows = grd2.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd2.deleteRow(checkedRows[i]);
        }
        dsEducation.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti1ValueChange(e){
    var dti1 = e.control;
    if (!checkDate()) {
        dti1.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti3ValueChange(e){
    var dti3 = e.control;
    if (!checkDate()) {
        dti3.value = "";
    }
}

function checkDate() {
    var dmEducation = app.lookup("dmEducation");
    var mtcltnYm = dmEducation.getValue("MTCLTN_YM");
    var grdtnYm = dmEducation.getValue("GRDTN_YM");
    
    //console.log("mtcltnYm", mtcltnYm);
    //console.log("grdtnYm", grdtnYm);
    
    if (mtcltnYm != null && mtcltnYm != "" && grdtnYm != null && grdtnYm != "") {
        if (mtcltnYm > grdtnYm) {
            util.Msg.alert(app, "입학년월은 졸업년월보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}



/*
 * "등록" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(e){
    var btn16 = e.control;
    
    var dmWork = app.lookup("dmWork");
    if (dmWork.getValue("BGNG_YMD") == null || dmWork.getValue("BGNG_YMD") == "") {
        util.Msg.alert(app, "시작일자를 입력해주시기 바랍니다.");
        return;
    }
    if (dmWork.getValue("WRKPLC_NM") == null || dmWork.getValue("WRKPLC_NM") == "") {
        util.Msg.alert(app, "근무처명을 입력해주시기 바랍니다.");
        return;
    }
    if (dmWork.getValue("WORK_HSTR_INFO_YN") == null || dmWork.getValue("WORK_HSTR_INFO_YN") == "") {
        util.Msg.alert(app, "근무이력정보 여부를 선택해주시기 바랍니다.");
        return;
    }
    if (!checkDate2()) {
        return;
    }
    
    var dsWork = app.lookup("dsWork");
    var dmWorker = app.lookup("dmWorker");
    
    dmWork.setValue("ENFSN_NO", dmWorker.getValue("ENFSN_NO"));
    dmWork.setValue("DEL_YN", "N");
    
    //console.log("dmWork", dmWork.getDatas());
    
    var mngSn = dmWork.getValue("MNG_SN");
    var checkCnt = dsWork.getConditionalRowCount("MNG_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsWork.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsWork.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmWork.getDatas());
    } else {
        var maxMngSn = dsWork.getConditionalMax(null, "MNG_SN");
        //console.log("maxMngSn", maxMngSn);
        dmWork.setValue("MNG_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsWork.insertRowData(0, false, dmWork.getDatas());
    }
    dsWork.commit();
    dmWork.clear();
    util.Control.redraw(app, ["grp22"]);
    
    var btn16 = app.lookup("btn16");
    btn16.value = "등록";
    
    //console.log("dsWork", dsWork.getRowDataRanged());
}

/*
 * "초기화" 버튼(btn15)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn15Click(e){
    var btn15 = e.control;
    
    var dmWork = app.lookup("dmWork");
    dmWork.reset();
    
    var dsWork = app.lookup("dsWork");
    dsWork.commit();
    
    util.Control.redraw(app, ["grp22"]);
}

/*
 * "수정" 버튼(btn13)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn13Click(e){
    var btn13 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd4 = app.lookup("grd4");
    
    var dmWork = app.lookup("dmWork");
    dmWork.build(dsWork.getRowData(grd4.getSelectedRowIndex()));
    dsWork.commit();
    dsWork.setRowState(grd4.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp22"]);
    
    var btn16 = app.lookup("btn16");
    btn16.value = "저장";
}

/*
 * "삭제" 버튼(btn14)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn14Click(e){
    var btn14 = e.control;
    
    var dsWork = app.lookup("dsWork");
    var grd4 = app.lookup("grd4");
    var checkedRows = grd4.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd4.deleteRow(checkedRows[i]);
        }
        dsWork.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}


/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti6ValueChange(e){
    var dti6 = e.control;
    
    if (!checkDate2()) {
        dti6.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti8ValueChange(e){
    var dti8 = e.control;
    
    if (!checkDate2()) {
        dti8.value = "";
    }
}

function checkDate2() {
    var dmWork = app.lookup("dmWork");
    var bgngYmd = dmWork.getValue("BGNG_YMD");
    var endYmd = dmWork.getValue("END_YMD");
    
    //console.log("bgngYmd", bgngYmd);
    //console.log("endYmd", endYmd);
    
    if (bgngYmd != null && bgngYmd != "" && endYmd != null && endYmd != "") {
        if (bgngYmd > endYmd) {
            util.Msg.alert(app, "시작일자는 종료일자보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}


//////// 자격 정보 ///////////////////////////////////////////////////////////

function test() {

    var dmQualification = app.lookup("dmQualification");
    
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    var atfino = cmnsinglefileupload1.getAppProperty("atfino");
    
    //console.log("atfino", atfino);
    
    if (dmQualification.getValue("ATFINO") != atfino) {
        dmQualification.setValue("ATFINO", atfino);
    }
    
    setTimeout(function() {
	    cmnsinglefileupload1.callAppMethod("removeAllFiles");
	    
	    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
	    cmnsinglefileview1.callAppMethod("removeAllFiles");
	}, 400);


    
    if (dmQualification.getValue("CERTI_NM") == null || dmQualification.getValue("CERTI_NM") == "") {
        util.Msg.alert(app, "자격증명을 입력해주시기 바랍니다.");
        return;
    }
    if (!checkDate3()) {
        return;
    }
    
    var dsQualification = app.lookup("dsQualification");
    var dmWorker = app.lookup("dmWorker");
    
    var qlfcInfoMngNo = dmWorker.getValue("QLFC_INFO_MNG_NO");
    
    if (qlfcInfoMngNo == null || qlfcInfoMngNo == "" || qlfcInfoMngNo == "0") {
        util.Submit.send(app, "subGetQualificationNo", function(pbSuccess) {
            if (pbSuccess) {
                qlfcInfoMngNo = app.lookup("dmQualificationNo").getValue("QLFC_INFO_MNG_NO");
                dmWorker.setValue("QLFC_INFO_MNG_NO", qlfcInfoMngNo);
                setQualification(qlfcInfoMngNo);
            }
        });
    } else {
        setQualification(qlfcInfoMngNo);
    }

}


/*
 * "등록" 버튼(btn12)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn12Click(e){
    var btn12 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    var mngSn = dmQualification.getValue("QLFC_INFO_SN");
    var checkCnt = dsQualification.getConditionalRowCount("QLFC_INFO_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt == 0) {
        var maxMngSn = dsQualification.getConditionalMax(null, "QLFC_INFO_SN");
        //console.log("maxMngSn", maxMngSn);
        dmQualification.setValue("QLFC_INFO_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
    }

    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    
    //console.log("QLFC_INFO_SN", dmQualification.getValue("QLFC_INFO_SN"));
    //console.log("cmnsinglefileupload1 atfino", cmnsinglefileupload1.getAppProperty("atfino"));
    //console.log("cmnsinglefileupload1 atcmflClNm", cmnsinglefileupload1.getAppProperty("atcmflClNm"));
    
    cmnsinglefileupload1.callAppMethod("send", test);
    
    //console.log("atcmflClNm", cmnsinglefileupload1.getAppProperty("atcmflClNm"));
}



function setQualification(qlfcInfoMngNo) {
    
    var dmQualification = app.lookup("dmQualification");
    var dsQualification = app.lookup("dsQualification");
    
    dmQualification.setValue("QLFC_INFO_MNG_NO", qlfcInfoMngNo);
    dmQualification.setValue("DEL_YN", "N");
    
    //console.log("dmQualification", dmQualification.getDatas());
    
    var mngSn = dmQualification.getValue("QLFC_INFO_SN");
    var checkCnt = dsQualification.getConditionalRowCount("QLFC_INFO_SN == " + (mngSn == null || mngSn == "" ? 0 : mngSn));
    
    if (checkCnt > 0) {
        var stateObj = dsQualification.getRowIndicesByState(cpr.data.tabledata.RowState.UPDATED);
        dsQualification.updateRow(stateObj[cpr.data.tabledata.RowState.UPDATED][0], dmQualification.getDatas());
    } else {
        var maxMngSn = dsQualification.getConditionalMax(null, "QLFC_INFO_SN");
        //console.log("maxMngSn", maxMngSn);
        //dmQualification.setValue("QLFC_INFO_SN", maxMngSn == null ? 1 : Number(maxMngSn) + 1);
        dsQualification.insertRowData(0, false, dmQualification.getDatas());
    }
    dsQualification.commit();
    
    //var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    //cmnsinglefileupload1.callAppMethod("removeAllFiles");
    
    //var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    //cmnsinglefileview1.callAppMethod("removeAllFiles");
    
    dmQualification.clear();
    util.Control.redraw(app, ["grp17"]);
    
    var btn12 = app.lookup("btn12");
    btn12.value = "등록";
    
    //console.log("dsQualification", dsQualification.getRowDataRanged());
    
    
    
    //console.log("dmQualification", dmQualification.getValue("ATFINO"));
    //console.log("cmnsinglefileupload1", cmnsinglefileupload1.getAppProperty("atfino"));
    //console.log("cmnsinglefileview1", cmnsinglefileview1.getAppProperty("atfino"));
    
}


/*
 * "초기화" 버튼(btn11)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn11Click(e){
    var btn11 = e.control;
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.reset();
    var dsQualification = app.lookup("dsQualification");
    dsQualification.commit();
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("removeAllFiles");
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    cmnsinglefileview1.callAppMethod("removeAllFiles");
    
    var btn12 = app.lookup("btn12");
    btn12.value = "등록";
    
    util.Control.redraw(app, ["grp17"]);
}

/*
 * "수정" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd3 = app.lookup("grd3");
    
    var dmQualification = app.lookup("dmQualification");
    dmQualification.build(dsQualification.getRowData(grd3.getSelectedRowIndex()));
    dsQualification.commit();
    dsQualification.setRowState(grd3.getSelectedRowIndex(), cpr.data.tabledata.RowState.UPDATED);
    util.Control.redraw(app, ["grp17"]);
    
    var btn12 = app.lookup("btn12");
    btn12.value = "저장";
    
    
    var cmnsinglefileupload1 = app.lookup("cmnsinglefileupload1");
    cmnsinglefileupload1.callAppMethod("getFiles");
    
    var cmnsinglefileview1 = app.lookup("cmnsinglefileupload6");
    cmnsinglefileview1.callAppMethod("getFiles");
    
}

/*
 * "삭제" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
    
    var dsQualification = app.lookup("dsQualification");
    var grd3 = app.lookup("grd3");
    var checkedRows = grd3.getCheckRowIndices();
    //console.log("checkedRows", checkedRows);
    if (checkedRows != null && checkedRows.length > 0) {
        for (var i=0; i < checkedRows.length; i++) {
            grd3.deleteRow(checkedRows[i]);
        }
        dsQualification.commit();
    } else {
        util.Msg.alert(app, "삭제할 행을 체크해주시기 바랍니다.");
    }
}


function checkDate3() {
    var dmQualification = app.lookup("dmQualification");
    var acqsYmd = dmQualification.getValue("ACQS_YMD");
    var qlfcExpryYmd = dmQualification.getValue("QLFC_EXPRY_YMD");
    
    //console.log("acqsYmd", acqsYmd);
    //console.log("qlfcExpryYmd", qlfcExpryYmd);
    
    if (acqsYmd != null && acqsYmd != "" && qlfcExpryYmd != null && qlfcExpryYmd != "") {
        if (acqsYmd > qlfcExpryYmd) {
            util.Msg.alert(app, "취득일자는 자격 만료일자보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti4ValueChange2(e){
    var dti4 = e.control;
    
    if (!checkDate3()) {
        dti4.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti5ValueChange2(e){
    var dti5 = e.control;
    
    if (!checkDate3()) {
        dti5.value = "";
    }
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddrSearch(e){
    var searchinputAddr = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            /*
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            // 지역 구분 코드
            var cmb4 = app.lookup("cmb4");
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
            */
        }
    });
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSearchinputAddrClick2(e){
    var searchinputAddr = e.control;
    onSearchinputAddrSearch(e);
}

/*
 * "비밀번호 변경" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click2(e){
    var btn5 = e.control;
    
    var ipb25 = app.lookup("ipb25");
    var userId = ipb25.value;
    if (userId == null || userId == "") {
        util.Msg.alert(app, "아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    if (ipb25.readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") != "사용 가능") {
        util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
        return;
    }
    
    var initValue = {USER_ID : userId, ENFSN_NO_FROM_LIST : enfsnNoFromList, 
                MOBILE_NUM : app.lookup("dmWorker").getValue("MBL_TELNO_ENCPT")};
    
    var sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword";
    var title = "비밀번호 변경";
    
    if (enfsnNoFromList == "0") {
        sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword2";
        title = "비밀번호 설정";
    }
    
    util.Dialog.open(app, sendApi, title, 640, 360, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
                
        if (dialog.returnValue != null && dialog.returnValue != "") {
            var dmWorker = app.lookup("dmWorker");
            dmWorker.setValue("USER_PSWD", dialog.returnValue);
            app.lookup("ipb25").readOnly = true;
            app.lookup("btn2").enabled = false;
        }
    
    }, initValue);
    
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb28SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb28 = e.control;
    var cmb32 = app.lookup("cmb32"); // 청소년동반자구분
    var ipb18 = app.lookup("ipb18"); // 직위기타내용
    if(cmb28.value == "09"){ // 청소년동반자
        cmb32.visible = true;
        ipb18.enabled = false;
        ipb18.value = "";
    } else if(cmb28.value == "99"){ // 기타
        cmb32.visible = false;
        cmb32.value = "";
        ipb18.enabled = true;
    } else {
        cmb32.visible = false;
        cmb32.value = "";
        ipb18.enabled = false;
        ipb18.value = "";
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb29SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb29 = e.control;
    var ipb19 = app.lookup("ipb19");
    if(cmb29.value == "99"){ // 기타
        ipb19.enabled = true;
    } else {
        ipb19.enabled = false;
        ipb19.value = "";
    }
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb6SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb6 = e.control;
    var ipb21 = app.lookup("ipb21"); // 겸직기관명
    var ipb22 = app.lookup("ipb22"); // 겸직기관 직위
    if(rdb6.value == "Y"){ // 전임
        ipb21.enabled = false;
        ipb22.enabled = false;
        ipb21.value = "";
        ipb22.value = "";
    } else {
        ipb21.enabled = true;
        ipb22.enabled = true;
    }
}


/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb30SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb30 = e.control;
    var ipb24 = app.lookup("ipb24");
    if(cmb30.value == "99"){
        ipb24.enabled = true;
    } else {
        ipb24.enabled = false;
        ipb24.value = "";
    }
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb8SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.RadioButton
     */
    var rdb8 = app.lookup("rdb8").value;
    var dsUseUnit = app.lookup("dsUseUnit");
    var dsJbpsSeCd = app.lookup("dsJbpsSeCd");
    var vsFilterExp = "";
    
    dsUseUnit.setFilter("UNT_TASKWK_SE_CD == '" + rdb8 + "'");
    console.log("dsUseUnit = ", dsUseUnit.getRowDataRanged());
   
    for(var i = 0; i < dsUseUnit.getRowCount(); i++){
        var vsCmmsCdVal = dsUseUnit.getValue(i, "CMMNS_CD_VALUE");
        
        vsFilterExp += "CMMNS_CD_VALUE == '" + vsCmmsCdVal + "'";
        
        if(i != dsUseUnit.getRowCount()-1){
            vsFilterExp += " || ";
        }
    }
    dsJbpsSeCd.setFilter(vsFilterExp);
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    if(dmCnterEnfsnInfo.getValue("CNTER_PRECON_UNT_TASKWK_SE_CD") != "" && dmCnterEnfsnInfo.getValue("ENFSN_NO") != ""){
        datamapToDataist();    
    } else {
        var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
        for(var i = 0; i < dsCnterEnfsnInfo.getRowCount(); i++){
            if(dsCnterEnfsnInfo.getValue(i, "CNTER_PRECON_UNT_TASKWK_SE_CD") ==  rdb8){
                dsCnterEnfsnInfo.copyToDataMap(app.lookup("dmCnterEnfsnInfo"), i);   
            }
        }
        //console.log(app.lookup("dmCnterEnfsnInfo").getDatas());
        datasetFilter();
    }
}

/*
 * dmCnterEnfsnInfo을 dsCnterEnfsnInfo에 담는다
 */
function datamapToDataist(){
    var dsCnterEnfsnInfo = app.lookup("dsCnterEnfsnInfo");
    var dmCnterEnfsnInfo = app.lookup("dmCnterEnfsnInfo");
    //console.log(dmCnterEnfsnInfo.getDatas());
    var colNames = dsCnterEnfsnInfo.getColumnNames();
    for(var i = 0; i < colNames.length; i++){
        var colName = colNames[i];
        dsCnterEnfsnInfo.setValue(0, colName, dmCnterEnfsnInfo.getValue(colName));
    }
    datasetFilter();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 국가자격증 추가
 */
function onComBtnGrid4Insert(e){
    var comBtnGrid4 = e.control;
    var dsCnterEnfsnCerti = app.lookup("dsCnterEnfsnCerti");
    var row = app.lookup("grd5").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    dsCnterEnfsnCerti.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 청소년관련 민간자격증
 */
function onComBtnGrid6Insert(e){
    var comBtnGrid6 = e.control;
    var dsCnterEnfsnYngbgsPrvateCerti = app.lookup("dsCnterEnfsnYngbgsPrvateCerti");
    var row = app.lookup("grd6").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnYngbgsPrvateCerti.setValue(row, "DEL_YN", "N");
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 * 전문인력 양성교육
 */
function onComBtnGrid10Insert(e){
    var comBtnGrid10 = e.control;
    var dsCnterEnfsnTrnngEdu = app.lookup("dsCnterEnfsnTrnngEdu");
    var row = app.lookup("grd9").getSelectedRowIndex();
    var untCd = app.lookup("rdb8").value;
    dsCnterEnfsnTrnngEdu.setValue(row, "ENFSN_NO", enfsnNo);
    dsCnterEnfsnTrnngEdu.setValue(row, "CNTER_PRECON_UNT_TASKWK_SE_CD", untCd);
    dsCnterEnfsnTrnngEdu.setValue(row, "INDEX_SN", row);
    dsCnterEnfsnTrnngEdu.setValue(row, "DEL_YN", "N");
}

/*
 * 추가정보 tab visible set
 */

function tabVisible(){
    var unitCd = app.lookup("cmb15").value;
    var orgCd = app.lookup("cmb18").value;
    var findRow = app.lookup("dsOrganization").findFirstRow("INST_NO == '" + orgCd + "'");
    var instTypeSeCd = "";
    if(findRow != null){
        instTypeSeCd = app.lookup("dsOrganization").getValue(findRow.getIndex(), "INST_TYPE_SE_CD");
    }
    var bVisible = false;
    if(unitCd == "U02" || unitCd == "U03" || unitCd == "U04" || unitCd == "U05" || unitCd == "U06"){
        if(instTypeSeCd == "5" || instTypeSeCd == "8"){
            bVisible = true;
        } else {
            bVisible = false;
        }
    } else {
        bVisible = false;
    }
    if(bVisible){
        app.lookup('tab1').getTabItemByID('5').visible = true;
        app.lookup('tab1').getTabItemByID('4').visible = false;
        app.lookup('tab1').getTabItemByID('3').visible = false;
        app.lookup('tab1').getTabItemByID('2').visible = false;
    }else{
        app.lookup('tab1').getTabItemByID('5').visible = false;
        app.lookup('tab1').getTabItemByID('4').visible = true;
        app.lookup('tab1').getTabItemByID('3').visible = true;
        app.lookup('tab1').getTabItemByID('2').visible = true;
    }
    //app.lookup("tab1").getTabItemByID("5").visible = bVisible; // 추가정보 텝 visible
}


/*
 * "중복 확인" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click4(e){
    var btn2 = e.control;
    
    var ipb1 = app.lookup("ipb25");
    var id = ipb1.value;

    if (id == null || id.trim() == "") {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    util.Submit.send(app, "subCheckIdDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            var checkVal = app.lookup("opt2");
            
            if (dmCheckId.getValue("idExists") == 1) {
                checkVal.value = "사용 불가";
            } else if (dmCheckId.getValue("idExists") == 0) {
                checkVal.value = "사용 가능";
            } else {
                checkVal.value = "";
            }
        }
    });
    
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb10Keyup(e){
    var ipb10 = e.control;
    
    if (ipb10.displayText != null && ipb10.displayText.trim() != "") {
        ipb10.value = util.Validator.phoneFormatter(ipb10.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb5Keyup(e){
    var ipb5 = e.control;
    
    if (ipb5.displayText != null && ipb5.displayText.trim() != "") {
        ipb5.value = util.Validator.phoneFormatter(ipb5.displayText, 1);
    }
}

/*
 * "닫기" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
    var btn3 = e.control;
    app.close();
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti7ValueChange(e){
    var dti7 = e.control;
    if (!checkDate4()) {
        dti7.value = "";
    }
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti9ValueChange(e){
    var dti9 = e.control;
    if (!checkDate4()) {
        dti9.value = "";
    }
}

function checkDate4() {
    var dti7 = app.lookup("dti7");
    var dti9 = app.lookup("dti9");
    if (dti7.value != null && dti7.value != "" && dti9.value != null && dti9.value != "") {
        //console.log("dti1", dti1.value);
        //console.log("dti2", dti2.value);
        if (dti7.value > dti9.value) {
            util.Msg.alert(app, "입사일은 퇴사일보다 클 수 없습니다.");
            return false;
        }
    }
    return true;
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti2ValueChange(e){
    var dti2 = e.control;
    
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    
    var date = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
    //console.log("date", date);
    
    if (Number(dti2.value) > Number(date)) {
        util.Msg.alert(app, "생일은 과거 일자여야 합니다.");
        dti2.value = "";
    }
}

/*
 * "회원 탈퇴" 버튼(btn17)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn17Click(e){
    var btn17 = e.control;
    
    util.Msg.confirm(app, "회원탈퇴하시면 청소년안전망시스템을 더 이상 사용할 수 없습니다.\n\r탈퇴하시겠습니까?", null, function(){
        /*확인버튼 콜백*/
        
        util.Submit.send(app, "subWithdrawal", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.alert(app, "탈퇴 처리 되었습니다.", null, function() {
                    util.Submit.send(app, "subUserLogout", function(pbSuccess) {
                        if (pbSuccess) {
                             top.location.reload();
                        }
                    });
                });
            }
        });
        
    }, function(){
         /*취소버튼 콜백*/
    }, "경고", null, true);
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb25Blur(e){
    var ipb25 = e.control;
    
    if (ipb25.readOnly == true || ipb25.value == "") {
        return;
    }
    
    var testStr = ipb25.value.replace(/[0-9]/g, "");
    
    if (!/^[a-z0-9]+$/i.test(ipb25.value)) {
        util.Msg.alert(app, "아이디는 알파벳과 숫자로만 구성됩니다.");
        ipb25.value = "";
        
    } else if (testStr.length == 0) {
        util.Msg.alert(app, "아이디는 알파벳을 포함해야 합니다.");
        ipb25.value = "";
        
    } else if (ipb25.value.length < 6 || ipb25.value.length > 30) {
        util.Msg.alert(app, "아이디 길이는 6자 이상 30자 이하입니다.");
        ipb25.value = "";
    }
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb25ValueChange(e){
    var ipb25 = e.control;
    
    var checkVal = app.lookup("opt2");
    checkVal.value = "";
}

/*
 * "기관명 검색" 버튼(btn21)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn21Click(e){
	var btn21 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        var dialog = e.control;
        
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            var orgCode = dmOrgDetail.getValue("INST_NO");
            
            if (orgCode == instNo) {
                
                util.Msg.alert(app, "같은 기관이 상위 기관이 될 수 없습니다.");
                
                dmOrgDetail.setValue("UP_INST_NO", "");
                
                var ipb45 = app.lookup("ipb45");
                ipb45.value = "";
                
            } else {
                dmOrgDetail.setValue("UP_INST_NO", instNo);
                
                var ipb45 = app.lookup("ipb45");
                ipb45.value = instNm;
            }
        }
        
    }, {
        "orgCode": ""
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchinputAddr2Search(e){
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
            
            var admCode = returnValue.getValue("ADM_CODE");
            var admCodeSi = admCode.substring(0, 2) + "00000000";
            var admCodeSgg = admCode.substring(0, 5) + "00000";
            
            var dmOrgDetail = app.lookup("dmOrgDetail");
            dmOrgDetail.setValue("CTPV_LINK_PBADMS_RGN_CD", admCodeSi);
            dmOrgDetail.setValue("SGG_LINK_PBADMS_RGN_CD", admCodeSgg);
            dmOrgDetail.setValue("EMD_LINK_PBADMS_RGN_CD", admCode);
            
            var cmb4 = app.lookup("cmb73");
            var cmb4Items = cmb4.getItems();
            for (var i = 0; i < cmb4Items.length; i++) {
                if ((tmp3 + (tmp4 != null && tmp4.trim() != "" ? " - " : "") + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti10ValueChange(e){
	var dti10 = e.control;
	
	if (dti10.value == "") {
	    return;
	}
	
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    
    var date = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
    
    //console.log("date", date);
    //console.log("dti6.value", dti6.value);
    
    if (Number(dti10.value) > Number(date)) {
        
        util.Msg.alert(app, "생일은 과거 일자여야 합니다.");
        
        dti10.value = "";
        
    } else {
        
    	var dmMemberInfo = app.lookup("dmMemberInfo");
    	
    	if (dmMemberInfo.getValue("YNGBGS_PRTCR_SE_CD") == "Y") {
    		
    		var dmFullFourteen = app.lookup("dmFullFourteen");
    		
    		//console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
    		//console.log("dti6", dti6.value);
    		
    		if (dti10.value < dmFullFourteen.getValue("fullFourteen")) {  // 만 14세 이상
    			util.Control.setVisible(app, false, ["grp59"]);
    		    util.Control.setVisible(app, true, ["grp53"]);
    		    dmMemberInfo.setValue("STTY_AGT_NM", "");
                dmMemberInfo.setValue("STTY_AGT_CTTPC_TELNO", "");
                fullFourteen = true;
    		} else {  // 만 14세 미만
    			util.Control.setVisible(app, false, ["grp53"]);
    		    util.Control.setVisible(app, true, ["grp59"]);
    		    dmMemberInfo.setValue("RGN_CD", "");
                dmMemberInfo.setValue("WRD_TELNO", "");
                dmMemberInfo.setValue("MBL_TELNO", "");
                fullFourteen = false;
    		}
    	}
	}
}

/*
 * "인증번호 받기" 버튼(btn19)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn19Click(e){
	var btn19 = e.control;
	
    var dmMemberInfo = app.lookup("dmMemberInfo");
    var sttyAgtCttpcTelno = dmMemberInfo.getValue("STTY_AGT_CTTPC_TELNO");
    
    if (sttyAgtCttpcTelno == null || sttyAgtCttpcTelno == "") {
        util.Msg.alert(app, "보호자 휴대폰 번호를 입력해주시기 바랍니다.");
        return;
    }
    
    if (!util.Validator.isTelMobile(sttyAgtCttpcTelno)) {
        util.Msg.alert(app, "휴대폰 번호 양식을 확인해주시기 바랍니다.");
        return;
    }
    
    var dmAuthSms = app.lookup("dmAuthSms");
    dmAuthSms.setValue("STTY_AGT_CTTPC_TELNO", sttyAgtCttpcTelno);
    
    util.Submit.send(app, "subAuthSms", function(pbSuccess) {
    	if (pbSuccess) {
    		util.Msg.alert(app, "인증번호가 전송되었습니다.");
    		var dmResult = app.lookup("dmResult");
    		dmResult.setValue("RESULT", "0");
    		util.Control.redraw(app, ["ipb39"]);
    	}
    });
}

/*
 * "인증번호 확인" 버튼(btn20)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn20Click(e){
	var btn20 = e.control;
    util.Submit.send(app, "subCheckAuthSmsToken", function(pbSuccess) {
    	if (pbSuccess) {
    	    var dmResult = app.lookup("dmResult");
    		if (dmResult.getValue("RESULT") == "1") {
    		    util.Msg.alert(app, "인증에 성공하였습니다.");
    		} else {
    		    util.Msg.alert(app, "인증에 실패하였습니다.");
    		}
    	}
    });
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb38Keyup(e){
	var ipb38 = e.control;
	if (ipb38.displayText != null && ipb38.displayText.trim() != "") {
        ipb38.value = util.Validator.phoneFormatter(ipb38.displayText, 1);
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb37SelectionChange(e){
	//var cmb37 = e.control;
	var cmb12 = app.lookup("cmb37");
	
	var cmb15 = app.lookup("cmb38");
	
	var cmb12Val = cmb12.value;
	
	if (cmb12Val == null || cmb12Val == "" || cmb12Val == "0") {
		cmb15.clearFilter();
	} else {
		cmb15.setFilter("SGG_CD ^= '" + cmb12Val + "'");
	}
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb37Keyup(e){
	var ipb37 = e.control;
	if (ipb37.displayText != null && ipb37.displayText.trim() != "") {
        ipb37.value = util.Validator.phoneFormatter(ipb37.displayText, 1);
    }
}

/*
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb50Keyup(e){
	var ipb50 = e.control;
	if (ipb50.displayText != null && ipb50.displayText.trim() != "") {
        ipb50.value = util.Validator.phoneFormatter(ipb50.displayText, 1);
    }
}

/*
 * "삭제" 버튼(btn22)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn22Click(e){
    var btn22 = e.control;
    
    //var dmEnfsnNo = app.lookup("dmEnfsnNo");
    
    //console.log("dmEnfsnNo", dmEnfsnNo.getDatas());
    
    util.Msg.confirm(app, "삭제하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subDeleteWorker", function(pbSuccess) {
            if (pbSuccess) {
                
                var dmMemberInfoCheck = app.lookup("dmMemberInfoCheck");
                
                if (dmMemberInfoCheck != null && dmMemberInfoCheck.getValue("resultStr") != null && dmMemberInfoCheck.getValue("resultStr") != "") {
                    util.Msg.alert(app, dmMemberInfoCheck.getValue("resultStr"));
                    
                } else {
                    util.Msg.alert(app, "삭제되었습니다.");
                }
            }
        });
    }, null, "종사자 삭제 확인");

}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb35SelectionChange(e){
    var cmb35 = e.control;
    
    var domain = "";
    
    var ipb35 = app.lookup("ipb35");
    
    domain = cmb35.value;
    
    var dmMemberInfo = app.lookup("dmMemberInfo");
    var emlAddr = dmMemberInfo.getValue("EML_ADDR");
    
    if (cmb35.value == "0") {
        domain = "";
    }
    
    //var emlId = emlAddr == null ? "" : emlAddr.indexOf("@") > -1 ? emlAddr.substring(0, emlAddr.indexOf("@")) : emlAddr;
    
    //dmWorker.setValue("EML_ADDR_ENCPT", emlId + "@" + domain);
    app.lookup("ipb35").value = domain;
    
    util.Control.redraw(app, ["ipb35"]);
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e, val){
    //var rdb1 = e.control;
    var rdb1 = app.lookup("rdb1");
    
    var dmPart = app.lookup("dmPart");
    dmPart.setValue("part", rdb1.value);
    var grp60 = app.lookup("grp44");
    
    var dmWorkerDetail = app.lookup("dmWorker");
    
    if (rdb1.value == "05") {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U03");  // 교육부인 경우
    } else {
        dmWorkerDetail.setValue("UNT_TASKWK_SE_CD", "U01");
    }
    
    if (rdb1.value == "01") {
        //여성가족부
        setDept('1000000948', 'cmb47', 'ipb48');
        grp60.getLayout().setRowVisible(6, false);
        dmWorkerDetail.setValue("OGDP_INST_NO", "1000000948"); 
    }else if(rdb1.value == "02") {
        //중앙관리기관
        setDept('1000000949', 'cmb47', 'ipb48');
        grp60.getLayout().setRowVisible(6, false);
        dmWorkerDetail.setValue("OGDP_DEPT_CD", "1000000949");
    }else {
        
        // 지자체, 경찰청, 교육부인 경우
        var dsOrgDept = app.lookup("dsOrgDept");
        dsOrgDept.clearData();
        app.lookup('cmb47').value = '';
        app.lookup('ipb48').value = '';
        app.lookup('ipb48').visible = false;
        dmWorkerDetail.setValue("OGDP_DEPT_CD", "");

        grp60.getLayout().setRowVisible(6, true);
        
        var dmListParam = app.lookup("dmListParam");
        dmListParam.setValue("unitTaskWork", "");
        dmListParam.setValue("engCtpvNm", "");
        dmListParam.setValue("orgName", "");
        dmListParam.setValue("rgnCd", "");
        if(rdb1.value == "03"){
            dmListParam.setValue("unitSystem", "U01");
        }else{
            dmListParam.setValue("unitSystem", "");
        }
        dmListParam.setValue("part", rdb1.value);
    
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
                        var newRowData = {
                            "CTPV_NM": rowDatas[i]["CTPV_NM"],
                            "ENG_CTPV_NM": rowDatas[i]["ENG_CTPV_NM"]
                        };
                        //console.log("newRowData", newRowData);
                        dsOrgRegionSido.pushRowData(newRowData);
                        dsOrgRegionSido.commit();
                        arrTmp.push(rowDatas[i]["ENG_CTPV_NM"]);
                    }
                }
                
                var cmb12 = app.lookup("cmb2");
                cmb12.value = "";
                var cmb13 = app.lookup("cmb4");
                cmb13.value = "";
                var cmb14 = app.lookup("cmb5");
                cmb14.value = val == null ? "" : val;
                if (val != null) {
                    var dmWorker = app.lookup("dmWorker");
                    onCmb5SelectionChange(null, dmWorker.getValue("OGDP_DEPT_CD"));
                }
                
                util.Control.redraw(app, ["cmb2", "cmb4", "cmb5"]);
            }
        });
    }
    
    // 직위 코드 단위 시스템
    var unitCode = "U01";
    if (rdb1.value == "05") {  // 교육부일 경우만
        unitCode = "U03";
    }
    
    var dsCommParam = app.lookup("dsCommParam");
    dsCommParam.clear();
    var insertRow = dsCommParam.insertRow(1);
    var newRowData = {"CMMNS_ID": "JBPS_SE_CD", "UNIT_CODE": unitCode, "DS_NAME": "dsJbpsSeCd"};
    insertRow.setRowData(newRowData);
    
    util.Submit.send(app, "subSelectCommonCodeUnit", function(pbSuccess) {
        if (pbSuccess){
            var dsJbpsSeCd = app.lookup("dsJbpsSeCd");
            var count = dsJbpsSeCd.getRowCount();
            var insertRow1 = dsJbpsSeCd.insertRow(count + 1);
            var newRowData1 = {
                "CMMNS_CD_ID" : "JBPS_SE_CD",
                "CMMNS_CD_VALUE" : "0",
                "CMMNS_CD_VALUE_NM" : "기타 (직접입력)",
                "ADDTNG_MNG_VALUE1" : "",
                "ADDTNG_MNG_VALUE2" : "",
                "ADDTNG_MNG_VALUE3" : "",
                "ADDTNG_MNG_VALUE4" : "",
                "ADDTNG_MNG_VALUE5" : "",
                "USE_YN" : "Y",
                "SRTNG_SQNCE" : ""
            };
            insertRow1.setRowData(newRowData1);
            
            if (!ValueUtil.isNull(dmWorkerDetail.getValue("JBPS_NM"))) {
                var cmb6 = app.lookup("cmb6");
                cmb6.selectItemByLabel(dmWorkerDetail.getValue("JBPS_NM"));
                //console.log("cmb6.value", cmb6.value);
                if (cmb6.value == null) {
                    cmb6.value = "0";
                }
            }
        }
    });
}

/*
 * "전용 가입" 아웃풋(opt7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt7Click(e){
    var opt7 = e.control;
    
    app.lookup("grpCont8").visible = false;  // 일반/전용 선택
    app.lookup("grpCont9").visible = true;  // 전용 가입 화면
    app.lookup("tab1").visible = false;  // 일반 가입 화면
    
    var dmWorkerDetail = app.lookup("dmWorker");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "Y");
    
}

/*
 * "종사자 일반가입" 아웃풋(opt4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt4Click(e){
    var opt4 = e.control;

    app.lookup("grpCont8").visible = false;  // 일반/전용 선택
    app.lookup("grpCont9").visible = false;  // 전용 가입 화면
    app.lookup("tab1").visible = true;  // 일반 가입 화면
    
    var dmWorkerDetail = app.lookup("dmWorker");
    dmWorkerDetail.setValue("PRVUSE_JOIN_SCRIN_YN", "N");
    
}

/*
 * "비밀번호 변경" 버튼(btn24)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn24Click(e){
    var btn24 = e.control;
    
    var ipb25 = app.lookup("ipb5");
    var userId = ipb25.value;
    if (userId == null || userId == "") {
        util.Msg.alert(app, "아이디를 입력해주시기 바랍니다.");
        return;
    }
    
    if (ipb25.readOnly == false && app.lookup("dmWorker").getValue("ID_DUPLICATE_CHECK") != "사용 가능") {
        util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
        return;
    }
    
    var initValue = {USER_ID : userId, ENFSN_NO_FROM_LIST : enfsnNoFromList, 
                MOBILE_NUM : app.lookup("dmWorker").getValue("MBL_TELNO_ENCPT")};
    
    var sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword";
    var title = "비밀번호 변경";
    
    if (enfsnNoFromList == "0") {
        sendApi = "app/itgcms/sysmgmt/05_user/ChangePassword2";
        title = "비밀번호 설정";
    }
    
    util.Dialog.open(app, sendApi, title, 640, 360, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
                
        if (dialog.returnValue != null && dialog.returnValue != "") {
            var dmWorker = app.lookup("dmWorker");
            dmWorker.setValue("USER_PSWD", dialog.returnValue);
            app.lookup("ipb5").readOnly = true;
            app.lookup("btn23").enabled = false;
        }
    
    }, initValue);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb6SelectionChange(e){
    var cmb6 = e.control;
    
    var ipb29 = app.lookup("ipb47");
    if (cmb6.value == "0") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = cmb6.text;
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb47SelectionChange(e){
    var cmb47 = e.control;
    
    var ipb29 = app.lookup("ipb48");
    if (cmb47.value == "000") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
    }
    
}

function onCmb19SelectionChange(e){
    var cmb47 = e.control;
    
    var ipb29 = app.lookup("ipb3");
    if (cmb47.value == "000") {
        ipb29.readOnly = false;
        ipb29.visible = true;
        ipb29.value = "";
    } else {
        ipb29.readOnly = true;
        ipb29.visible = false;
        ipb29.value = "";
    }
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange2(e){
    var cmb12 = e.control;
    
    var dsOrgRegionSgg = app.lookup("dsOrgRegionSgg");
    var dsOrgRegion = app.lookup("dsOrgRegion");
    
    var rowDatas = dsOrgRegion.getRowDataRanged();
    //console.log("rowDatas", rowDatas);
    var arrTmp = new Array();
    dsOrgRegionSgg.clear();
    for (var i = 0; i < rowDatas.length; i++) {
        //console.log("ENG_CTPV_NM", rowDatas[i]["ENG_CTPV_NM"], "cmb5.value", cmb5.value);
        if (rowDatas[i]["ENG_CTPV_NM"] == cmb12.value && arrTmp.indexOf(rowDatas[i]["SGG_CD"]) == -1) {
            if (rowDatas[i]["SGG_NM"] != null && rowDatas[i]["SGG_NM"] != "") {
                var newRowData = {
                    "SGG_CD": rowDatas[i]["SGG_CD"],
                    "SGG_NM": rowDatas[i]["SGG_NM"]
                };
                //console.log("newRowData", newRowData);
                dsOrgRegionSgg.pushRowData(newRowData);
                dsOrgRegionSgg.commit();
                arrTmp.push(rowDatas[i]["SGG_CD"]);
            }
        }
    }
    
    var cmb13 = app.lookup("cmb4");
    cmb13.value = "";
    var cmb14 = app.lookup("cmb5");
    cmb14.value = "";
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    //console.log("dsOrgRegionSgg", dsOrgRegionSgg.getRowDataRanged())
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    //dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    dmListParam.setValue("engCtpvNm", cmb12.value);
    dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    
    util.Control.redraw(app, ["cmb4"]);
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb28 = e.control;
    
    var cmb29 = app.lookup("cmb5");
    cmb29.value = "";
    
    var cmb26 = app.lookup("cmb2");
    
    //var dsOrganization = app.lookup("dsOrganization");
    //dsOrganization.clearFilter();
    //if (cmb28.value != null && cmb28.value != "") {
    //dsOrganization.setFilter("RGN_CD == '" + cmb28.value + "'");
    //} else if (cmb26.value != null && cmb26.value != "") {
    //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb26.value + "'");
    //}
    
    var dmListParam = app.lookup("dmListParam");
    dmListParam.clear();
    //dmListParam.setValue("unitSystem", app.lookup("cmb27").value);
    
    if (cmb28.value != null && cmb28.value != "") {
        //dsOrganization.setFilter("RGN_CD == '" + cmb17.value + "'");
        
        dmListParam.setValue("rgnCd", cmb28.value);
        dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
        util.Submit.send(app, "subOrganization", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
        
    } else if (cmb26.value != null && cmb26.value != "") {
        //dsOrganization.setFilter("ENG_CTPV_NM == '" + cmb16.value + "'");
        
        dmListParam.setValue("engCtpvNm", cmb26.value);
        dmListParam.setValue("part", app.lookup("dmPart").getValue("part"));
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
function onCmb5SelectionChange(e) {
    //var cmb29 = e.control;
    var cmb5 = app.lookup("cmb5");
    setDept(cmb5.value, 'cmb47', 'ipb48');
    
//    
//    // 기관을 선택할 때 해당 부서 목록을 가져온다.
//    var dmOrgCode = app.lookup("dmOrg");
//    dmOrgCode.setValue("orgCode", cmb5.value);
//    
//    var dsOrgDept = app.lookup("dsOrgDept");
//    
//    dsOrgDept.clearData();
//    
//    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
//        if (pbSuccess) {
//            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
//            var newRowData = {
//                "INST_NO": cmb5.value,
//                "DEPT_CD": "000",
//                "DEPT_NM": "- 기타 (직접입력) -"
//            };
//            insertRow.setRowData(newRowData);
//            
//            var cmb47 = app.lookup("cmb47");
//            cmb47.value = val == null ? "" : val;
//        }
//    });
}

function setDept(orgCode, deptCmd, deptEtcText){
    // 기관을 선택할 때 해당 부서 목록을 가져온다.
    var dmOrgCode = app.lookup("dmOrg");
    dmOrgCode.setValue("orgCode", orgCode);
    
    var dsOrgDept = app.lookup("dsOrgDept");
    
    dsOrgDept.clearData();
    
    util.Submit.send(app, "subSelectDept", function(pbSuccess) {
        if (pbSuccess) {
            var insertRow = dsOrgDept.insertRow(dsOrgDept.getRowCount() == 0 ? 0 : dsOrgDept.getRowCount() - 1);
            var newRowData = {
                "INST_NO": dmOrgCode,
                "DEPT_CD": "000",
                "DEPT_NM": "- 기타 (직접입력) -"
            };
            insertRow.setRowData(newRowData);
            if(dsOrgDept.getRowCount() == 1){
                app.lookup(deptCmd).value = '000';
                app.lookup(deptCmd).visible = false;
                app.lookup('grp48').getLayout().setColumnVisible(0, false);
                app.lookup('grp63').getLayout().setColumnVisible(0, false);
                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = true; 
            }else{
                app.lookup(deptCmd).value = '';
                app.lookup(deptCmd).visible = true;
                app.lookup('grp48').getLayout().setColumnVisible(0, true);
                app.lookup('grp63').getLayout().setColumnVisible(0, true);
                app.lookup(deptEtcText).value = '';
                app.lookup(deptEtcText).visible = false;    
            }
            util.Control.redraw(app, ['grp48', 'grp63']);
            
        }
    });
}

/*
 * "중복 확인" 버튼(btn23)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn23Click(e){
    var btn23 = e.control;
    
    var ipb1 = app.lookup("ipb5");
    var id = ipb1.value;

    if (id == null || id.trim() == "") {
        util.Msg.alert(app, "아이디를 입력해주세요.");
        return;
    }
    
    var dmCheckId = app.lookup("dmCheckId");
    
    dmCheckId.setValue("id", id);
    
    util.Submit.send(app, "subCheckIdDuplicate", function(pbSuccess) {
        if (pbSuccess) {
            var checkVal = app.lookup("checkVal2");
            
            if (dmCheckId.getValue("idExists") == 1) {
                checkVal.value = "사용 불가";
            } else if (dmCheckId.getValue("idExists") == 0) {
                checkVal.value = "사용 가능";
            } else {
                checkVal.value = "";
            }
        }
    });
    
}
