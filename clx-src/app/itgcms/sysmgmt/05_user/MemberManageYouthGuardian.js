/************************************************
 * @파일명 : MemberManageYouthGuardian.js
 * @프로그램명 :  
 * @작성자 : Lee.Ji.Seob
 * @작성일자: 2022. 9. 19. 오후 1:27:26
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var fullFourteen = false;  // 만 14세 이상 여부

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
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
 * 데이터 저장 서브미션 호출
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    util.Submit.send(app, "subOnload", function(pbSuccess) {
    	if (pbSuccess) {
    		
		    var voInitValue = app.getHostProperty("initValue");
		    
		    var dmMemberInfo = app.lookup("dmMemberInfo");
		    
		    if (voInitValue && voInitValue["rowData"] != null) {
		            
		        dmMemberInfo.build(voInitValue["rowData"]);
		        
		        if (dmMemberInfo.getValue("RGN_CD") != null && dmMemberInfo.getValue("RGN_CD") != "") {
		        	app.lookup("cmb12").value = dmMemberInfo.getValue("RGN_CD").substr(0, 2);
		        	onCmb12SelectionChange();
		        }
		        
		        if (dmMemberInfo.getValue("EML_ADDR") != null && dmMemberInfo.getValue("EML_ADDR") != "") {
		        	var tmpArr = dmMemberInfo.getValue("EML_ADDR").split("@");
		        	app.lookup("ipb28").value = tmpArr[0];
		        	app.lookup("ipb29").value = tmpArr[1];
		        }
		        
		        if (voInitValue["readOnly"] == "1") {
		        	app.lookup("grpData").readOnly = true;
		        	app.lookup("grp5").visible = true;
		        	app.lookup("btnUpdate").visible = false;
		        	app.lookup("btn6").visible = false;  // 중복 확인
		        	//app.lookup("ipb53").readOnly = true;  // 사용자 아이디
		        
		        } else {
		        	
		        	if (!ValueUtil.isNull(dmMemberInfo.getValue("USER_ID"))) {
		        		app.lookup("ipb53").readOnly = true;
		        		app.lookup("btn6").visible = false;  // 중복 확인
		        	}
		        }
		        
		        if (dmMemberInfo.getValue("YNGBGS_PRTCR_SE_CD") == "Y" || voInitValue["PERSON"] == "YOUTH") {  // 청소년 보호자 구분

		        	var dmFullFourteen = app.lookup("dmFullFourteen");
		        	
		        	//console.log("fullFourteen", dmFullFourteen.getValue("fullFourteen"));
		        	//console.log("BRTH_YMD", dmMemberInfo.getValue("BRTH_YMD"));
		        	
		        	//if (Number(dmFullFourteen.getValue("fullFourteen")) < Number(dmMemberInfo.getValue("BRTH_YMD"))) {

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
			         
                    var dti6 = app.lookup("dti6");
                    var dmFullFourteen = app.lookup("dmFullFourteen");
                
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
                
		        
		        } else {  // 청소년 이외의 경우
		        	app.lookup("grp59").visible = false;
			        app.lookup("grp53").visible = true;
		        }
		        
		        if (voInitValue["PERSON"] == "YOUTH") {
		    		dmMemberInfo.setValue("YNGBGS_PRTCR_SE_CD", "Y");
		    	
		    	} else if (voInitValue["PERSON"] == "GUARDIAN") {
		    		dmMemberInfo.setValue("YNGBGS_PRTCR_SE_CD", "G");
		    	}
		    
		    } else if (voInitValue && voInitValue["PERSON"] == "YOUTH") {
		    	dmMemberInfo.setValue("YNGBGS_PRTCR_SE_CD", "Y");
		    	
		    	app.lookup("grp59").visible = false;
			    app.lookup("grp53").visible = false;
			    
			    app.lookup("btnUpdate").value = "저장";
			    
			    app.lookup("rdb13").value = "N";
			    app.lookup("rdb14").value = "N";
			    
		    } else if (voInitValue && voInitValue["PERSON"] == "GUARDIAN") {
		    	dmMemberInfo.setValue("YNGBGS_PRTCR_SE_CD", "G");
		    	
		    	app.lookup("grp59").visible = false;
			    app.lookup("grp53").visible = true;
			    
			    app.lookup("btnUpdate").value = "저장";
			    
			    app.lookup("rdb13").value = "N";
			    app.lookup("rdb14").value = "N";
		    }
		    
		    if (app.lookup("ipb53").readOnly == true) {
		        app.lookup("ipb52").focus();
		    } else {
		        app.lookup("ipb53").focus();
		    }
		    
    		util.Control.redraw(app, ["grpData"]);
    	}
    });
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb12SelectionChange(e){
	//var cmb12 = e.control;
	var cmb12 = app.lookup("cmb12");
	
	var cmb15 = app.lookup("cmb15");
	
	var cmb12Val = cmb12.value;
	
	if (cmb12Val == null || cmb12Val == "" || cmb12Val == "0") {
		cmb15.clearFilter();
	} else {
		cmb15.setFilter("SGG_CD ^= '" + cmb12Val + "'");
	}
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onDti6ValueChange(e){
	var dti6 = e.control;
	
	if (dti6.value == "") {
	    return;
	}
	
    var now = new Date();
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    
    var date = y + "" + (m < 10 ? "0" + m : m) + "" + (d < 10 ? "0" + d : d);
    
    //console.log("date", date);
    //console.log("dti6.value", dti6.value);
    
    if (Number(dti6.value) > Number(date)) {
        
        util.Msg.alert(app, "생일은 과거 일자여야 합니다.");
        
        dti6.value = "";
        
    } else {
        
    	var dmMemberInfo = app.lookup("dmMemberInfo");
    	
    	if (dmMemberInfo.getValue("YNGBGS_PRTCR_SE_CD") == "Y") {
    		
    		var dmFullFourteen = app.lookup("dmFullFourteen");
    		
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
    		}
    	}
	}
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
	var btnUpdate = e.control;
	
	var dmMemberInfo = app.lookup("dmMemberInfo");
	
	if (!ValueUtil.isNull(app.lookup("ipb28").value) && !ValueUtil.isNull(app.lookup("ipb29").value)) {
		dmMemberInfo.setValue("EML_ADDR", app.lookup("ipb28").value + "@" + app.lookup("ipb29").value);
	}
	
	var opt1 = app.lookup("opt1");
	var ipb53 = app.lookup("ipb53");  // 사용자 아이디
	
	if (ipb53.readOnly == false && !ValueUtil.isNull(ipb53.value) && opt1.value != "사용 가능") {
		util.Msg.alert(app, "아이디 중복 여부를 체크해주시기 바랍니다.");
		return;
	}
	
	var ipb52 = app.lookup("ipb52");  // 성명
	if (ipb52.value == null || ipb52.value.trim() == "") {
		util.Msg.alert(app, "성명을 입력해주시기 바랍니다.");
		return;
	}
	
	var ipb49 = app.lookup("ipb49");  // 비밀번호
	var ipb2 = app.lookup("ipb2");  // 비밀번호 확인
	
	if ((!ValueUtil.isNull(ipb53.value) && ipb53.readOnly == false) || 
		(!ValueUtil.isNull(ipb49.value) || !ValueUtil.isNull(ipb2.value))) {
		
	    if (ipb49.value == null || ipb49.value == "") {
	        util.Msg.alert(app, "비밀번호를 입력해주시기 바랍니다.");
	        return;
	    }
	    if (ipb2.value == null || ipb2.value == "") {
	        util.Msg.alert(app, "확인 비밀번호를 입력해주시기 바랍니다.");
	        return;
	    }
	    if (ipb49.value != ipb2.value) {
	        util.Msg.alert(app, "비밀번호와 확인 비밀번호가 다릅니다.");
	        return;
	    }
	    
	    //var regExpPassword = /^(?=.*[a-zA-Z])(?=.*[0-9])(?=.*[\W_]).{8,30}$/;
	    
	    //if (!regExpPassword.test(ipb49.value)) {
	        //util.Msg.alert(app, "비밀번호는 영문자, 숫자, 특수문자를 모두 사용하여, 8자 이상, 30자 이하로 설정하십시오.");
	        //return;
	    //}
    }
    
	var dti6 = app.lookup("dti6");  // 생년월일
	if (dti6.value == null || dti6.value.trim() == "") {
		util.Msg.alert(app, "생년월일을 입력해주시기 바랍니다.");
		return;
	}
	
	var rdb12 = app.lookup("rdb12");  // 성별
	if (rdb12.value == null || rdb12.value.trim() == "") {
		util.Msg.alert(app, "성별을 입력해주시기 바랍니다.");
		return;
	}
	
	if (dmMemberInfo.getValue("YNGBGS_PRTCR_SE_CD") == "Y" && !fullFourteen) {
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
	
	if (ipb49.value != null && ipb49.value != "") {
	   dmMemberInfo.setValue("USER_PSWD_ENCPT", btoa(ipb49.value));
	}
	
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			util.Msg.alert(app, app.lookup("btnUpdate").value + "되었습니다.", null, function() {
			    app.close();
			});
		}
	});
}

/*
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb53ValueChange(e){
	var ipb53 = e.control;
	app.lookup("opt1").value = "";
}

/*
 * 인풋 박스에서 blur 이벤트 발생 시 호출.
 * 컨트롤이 포커스를 잃은 후 발생하는 이벤트.
 */
function onIpb53Blur(e){
	//var ipb53 = e.control;
	
	var ipb53 = app.lookup("ipb53");  // 사용자 아이디
    
    if (ipb53.readOnly != true && !ValueUtil.isNull(ipb53.value)) {
	    
	    var testStr = ipb53.value.replace(/[0-9]/g, "");
	    
	    if (!/^[a-z0-9]+$/i.test(ipb53.value)) {
	        util.Msg.alert(app, "아이디는 알파벳과 숫자로만 구성됩니다.");
	        ipb53.value = "";
	        
	    } else if (testStr.length == 0) {
	        util.Msg.alert(app, "아이디는 알파벳을 포함해야 합니다.");
	        ipb53.value = "";
	        
	    } else if (ipb53.value.length < 6 || ipb53.value.length > 30) {
	        util.Msg.alert(app, "아이디 길이는 6자 이상 30자 이하입니다.");
	        ipb53.value = "";
	    }
    }
    
}

/*
 * "중복 확인" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(e){
	var btn6 = e.control;
	
	var ipb1 = app.lookup("ipb53");
	var id = ipb1.value;
	
	if (id == null || id == "") {
		util.Msg.alert(app, "아이디를 입력해주세요.");
		return;
	}
	
	var dmCheckId = app.lookup("dmCheckId");
	
	dmCheckId.setValue("id", id);

    util.Submit.send(app, "subCheckIdDuplicate", function(){
        
        var checkVal = app.lookup("opt1");
        
        //util.Msg.alert(app, "idExists : " + dmCheckId.getValue("idExists"));
        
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
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb14SelectionChange(e){
	var cmb14 = e.control;
		
	var ipb29 = app.lookup("ipb29");
    
    ipb29.value = cmb14.value;
    
    if (cmb14.value == "0") {
        ipb29.value = "";
    }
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
 * 인풋 박스에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onIpb15Keyup(e){
	var ipb15 = e.control;
	if (ipb15.displayText != null && ipb15.displayText.trim() != "") {
        ipb15.value = util.Validator.phoneFormatter(ipb15.displayText, 1);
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
 * "인증번호 받기" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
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
 * "인증번호 확인" 버튼(btn10)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn10Click(e){
    var btn10 = e.control;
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
 * 인풋 박스에서 value-change 이벤트 발생 시 호출.
 * 변경된 value가 저장된 후에 발생하는 이벤트.
 */
function onIpb38ValueChange(e){
    var ipb38 = e.control;
    var dmResult = app.lookup("dmResult");
    dmResult.setValue("RESULT", "0");
}

/*
 * "삭제" 버튼(btnUpdate2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdate2Click(e){
    var btnUpdate2 = e.control;
    
    var dmMemberInfo = app.lookup("dmMemberInfo");
    
    console.log("dmMemberInfo", dmMemberInfo.getDatas());
    
    util.Msg.confirm(app, "삭제하시겠습니까?", null, function() {
        
        util.Submit.send(app, "subDeleteYouthGuardian", function(pbSuccess) {
            if (pbSuccess) {
                
                var dmResult = app.lookup("dmResult");
                
                util.Msg.alert(app, dmResult.getValue("RESULT"));
            }
        });
    }, null, "청소년/보호자 삭제 확인");
    
}
