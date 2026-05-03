/************************************************
 * @파일명 : evdyDscsnCls.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 1. 24. 오후 5:50:12
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : lee.sangtek 2022-06-14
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
function doList(psStatus) {
	
	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess) {
		if (pbSuccess) {
			if (psStatus == "save") {
				//갱신된 데이터가 조회되었습니다.
				util.Msg.notify(app, "INF-M005");
			} else {
				//조회되었습니다.
				util.Msg.notify(app, "INF-M001");
			}
			
			setCounselorRow();
		}
	});
}

/**
 * 데이터 저장
 */
function doSave() {
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess) {
		if (pbSuccess) {
			doList("save");
		}
	});
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup() {
	
	util.Dialog.open(app, "appId", "appTitle", 940, 760, function( /*cpr.events.CUIEvent*/ e) {
		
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
		
	}, initValue);
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD"); 
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess) {
		
		if (pbSuccess) {
		    
		    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
		    
		    if (findDeptList.length > 0) {
		        dmSearch.setValue("DEPT_CD", userDeptCd);
		    } else {
		        vcDeptCombo.selectItem(0);
		    }
		    
			dmSearch.setValue("INQ_YMD", moment().format("YYYYMMDD"));
			
			util.Control.redraw(app, "grpSearch");
			
			util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
		}
	});
	
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    var dmSearch = app.lookup("dmSearch");
    var dsCyberDeptList = app.lookup("dsSearchCombo");
    var vcDeptCombo = app.lookup("cmb1");
    var userDeptCd = util.Auth.getUserInfo(app, "DEPT_CD");
    
    dmSearch.reset();
    
    var findDeptList = dsCyberDeptList.findAllRow("DEPT_CD == " + userDeptCd);
    
    if (findDeptList.length > 0) {
        dmSearch.setValue("DEPT_CD", userDeptCd);
    } else {
        vcDeptCombo.selectItem(0);
    }
    
    dmSearch.setValue("INQ_YMD", moment().format("YYYYMMDD"));
    
	util.Control.redraw(app, "grpSearch");
	
}


/*
 * "Output" 아웃풋(비밀게시판)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptBoardSecClick(e) {
	var opt1 = e.control;
	var param = {
		'BoardSecNo': opt1.value
	}
	
	//	util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbscttDetail", "비밀상담상세게시판", 940, 760, function(){
	//        
	//    },param);
	
//	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbscttDetail", "비밀상담상세게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//		pcEmb.ready(function() {
//			if (pcEmb.hasAppMethod("evdyDscsnList")) {
//				pcEmb.callAppMethod("evdyDscsnList", param);
//			}
//		})
//	});
	
	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbscttList", "비밀게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                if (pcEmb.hasAppMethod("evdyDscsnList")) {
                    pcEmb.callAppMethod("evdyDscsnList", param);
                }
            })
        } else {
            if (pcEmb.hasAppMethod("evdyDscsnList")) {
                pcEmb.callAppMethod("evdyDscsnList", param);
            }
        }
    });
}

/*
 * "Output" 아웃풋(솔로봇)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptBoardSolrobotClick(e) {
	var opt3 = e.control;
	var param = {
		'SolrobotNo': opt3.value
	}
	//	util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbssolDetail", "솔로봇상세게시판", 940, 760, function(){
	//        
	//    },param);
	
//	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbssolDetail", "솔로봇상세게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//		pcEmb.ready(function() {
//			if (pcEmb.hasAppMethod("evdyDscsnList")) {
//				pcEmb.callAppMethod("evdyDscsnList", param);
//			}
//		})
//	});
	
	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbssolList", "솔로봇게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                if (pcEmb.hasAppMethod("evdyDscsnList")) {
                    pcEmb.callAppMethod("evdyDscsnList", param);
                }
            })
        } else {
            if (pcEmb.hasAppMethod("evdyDscsnList")) {
                pcEmb.callAppMethod("evdyDscsnList", param);
            }
        }
    });
	
}

/*
 * "Output" 아웃풋(이음-e)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptBoardEumClick(e) {
	var opt5 = e.control;
	
	var param = {
		'BoardEumNo': opt5.value
	}
	//	util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbseumDetail", "이음-e상세게시판", 940, 760, function(){
	//        
	//    },param);
	
//	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbseumDetail", "이음-e상세게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//		pcEmb.ready(function() {
//			if (pcEmb.hasAppMethod("evdyDscsnList")) {
//				pcEmb.callAppMethod("evdyDscsnList", param);
//			}
//		})
//	});
	
	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbseumList", "이음-e", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                if (pcEmb.hasAppMethod("evdyDscsnList")) {
                    pcEmb.callAppMethod("evdyDscsnList", param);
                }
            })
        } else {
            if (pcEmb.hasAppMethod("evdyDscsnList")) {
                pcEmb.callAppMethod("evdyDscsnList", param);
            }
        }
    });
	
}

/*
 * "Output" 아웃풋(자녀맘터치)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptBoardEumCommentClick(e) {
	var opt6 = e.control;
	var param = {
		'MomComment': opt6.value
	}
	//	util.Dialog.open(app, "app/couns/constt/medscsnntabrd/bbsmomDetail", "자녀맘터치상세게시판", 940, 760, function(){
	//        
	//    },param);
	
//	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbsmomDetail", "자녀맘터치상세게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
//		pcEmb.ready(function() {
//			if (pcEmb.hasAppMethod("evdyDscsnList")) {
//				pcEmb.callAppMethod("evdyDscsnList", param);
//			}
//			
//		})
//	});
	
	util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbsmomList", "자녀맘 터치법", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
	    if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                if (pcEmb.hasAppMethod("evdyDscsnList")) {
                    pcEmb.callAppMethod("evdyDscsnList", param);
                }
            })
        } else {
            if (pcEmb.hasAppMethod("evdyDscsnList")) {
                pcEmb.callAppMethod("evdyDscsnList", param);
            }
        }
    });
	
}

/*
 * 조회된 데이터 셋을 기반으로 동적으로 컨트롤 생성 function
 */
function setCounselorRow() {
    
    var vsDscsnAltmnt = app.lookup("dsDscsnAltmnt");
    var vcGrpDscsnAltmnt = app.lookup("grpDscsnAltmnt");
    
    var vaRows = vcGrpDscsnAltmnt.getLayout().getRows();
    if(vaRows.length > 1) {
        var vaDelRowIdxs = [];
        vaRows.forEach(function(each, idx){
        	if(idx > 0) {
        	    vaDelRowIdxs.push(idx);
        	}
        });
        vcGrpDscsnAltmnt.getLayout().removeRows(vaDelRowIdxs);
        vcGrpDscsnAltmnt.getLayout().insertRows(["25px"]);
    }
    
    var vnRowCnt = vsDscsnAltmnt.getRowCount();
    
    if(vnRowCnt == 0) {
        
        var vcOptName = new cpr.controls.Output();
        vcOptName.value = "조회된 내역이 없습니다.";
        vcOptName.style.css({
            "text-align" : "center",
        });
        
        vcGrpDscsnAltmnt.addChild(vcOptName, {
            "colIndex" : 0,
            "rowIndex" : 1,
            "colSpan" : 5
        });
        
        return false   
    };
    
    // USER_ID 값으로 중복된 값을 제거하여 상담사아이디 컬럼값을 생성한다.
    var vaDistUserId = vsDscsnAltmnt.getUnfilteredDistinctValues("USER_ID");
    console.log(vaDistUserId);
    
    vaDistUserId.forEach(function(userId, idx){
        console.log("아이디 : " + userId);
        console.log("인덱스 : " + idx);
       
    	// 해당 USER_ID 값에 할당된 로우 반환
    	var vaFindTargetRow = vsDscsnAltmnt.findFirstRow("USER_ID == '" + userId + "'");
    	console.log(vaFindTargetRow);
    	
    	// idx의 값이 0이 아니면 폼 레이아웃에 새로운 행 추가
    	if(idx != 0) vcGrpDscsnAltmnt.getLayout().insertRows(["25px"]);
    	
    	// 상담자 아이디와 상담자 이름을 할당할 아웃풋을 생성합니다.
    	var vsUserId = vaFindTargetRow.getValue("USER_ID");
    	var vsUserName = vaFindTargetRow.getValue("USER_NM");
    	
    	var vcOptName = new cpr.controls.Output();
    	vcOptName.value = vsUserName + "(" + vsUserId + ")";
    	vcOptName.style.css({
    	    "text-align" : "center",
    	});
    	
    	// 생성된 상담자 아이디와 이름 아웃풋 컨트롤을 그룹에 넣어줍니다.
    	vcGrpDscsnAltmnt.addChild(vcOptName, {
    		"colIndex" : 0,
    		"rowIndex" : idx + 1      // 헤더 로우 + 1
    	});
    	 
        // "01" : 솔로봇 / "03" : 이음-e / "05" : 비밀 / "15" : 자녀맘터치
        var vaBbscttType = ["01", "03", "05", "15"];
        var vsBbscttTypeSeCd = null;
        
        vaBbscttType.forEach(function(type){
            
            var vaTargetRows = vsDscsnAltmnt.findAllRow("USER_ID == '" + userId + "' && BBSCTT_TYPE_SE_CD == '" + type + "'");
            
            if(vaTargetRows.length == 0) {
                return false;    
            } else {
                vsBbscttTypeSeCd = type;
            }
            
            // 게시판유형에 따른 글번호를 담을 flow 레이아웃 그룹 생성
            var vcGrpFlow = new cpr.controls.Container("");
            var voFlowLayout = new cpr.controls.layouts.FlowLayout();
            voFlowLayout.scrollable = false;
            voFlowLayout.horizontalSpacing = 0;
            voFlowLayout.horizontalAlign = "center";
            vcGrpFlow.setLayout(voFlowLayout);
            
            (function(container) {
        
                vaTargetRows.forEach(function(row){   // row 객체로 반복문
                    var boardNo = row.getValue("BBSCTT_ESNTAL_NO");
                    var boardType = row.getValue("BBSCTT_TYPE_SE_CD");
                    var ReteEsntalNo = row.getValue("RETE_ESNTAL_NO");
                    var ReteDelYn = row.getValue("RETE_DEL_YN");
                    var CmntCnt = row.getValue("CMNT_CNT");
                    var vaStr = "ㅇ";
                    
                    console.log("boardNo == " + boardNo);
                    console.log("ReteEsntalNo == " + ReteEsntalNo);
                    console.log("ReteDelYn == " + ReteDelYn);
                    
                    var vcGrpForm = new cpr.controls.Container("grpBoard");
//                    vcGrpForm.style.css({
//                        "cursor" : "pointer"
//                    })
                    var voFormLayout = new cpr.controls.layouts.FormLayout();
                    voFormLayout.scrollable = false;
                    voFormLayout.horizontalSpacing = "0px";
                    voFormLayout.verticalSpacing = "0px";
                    voFormLayout.setColumns(["30px", "8px", "10px"]);
                    voFormLayout.setColumnAutoSizing(0, true);
                    voFormLayout.setColumnAutoSizing(1, true);
                    voFormLayout.setColumnAutoSizing(2, true);
                    voFormLayout.setRows(["1fr"]);
                    vcGrpForm.setLayout(voFormLayout);
                    
                    (function(subContainer) {
                        // "cursor" : "pointer"
                        var vcOptBoardNo = new cpr.controls.Output("optBoardNo");
                        vcOptBoardNo.value = boardNo + "(";
                        vcOptBoardNo.style.css({
                            "cursor" : "pointer",
                            "padding-right" : "0px"
                        })
                        
                        vcOptBoardNo.addEventListener("mouseenter", function(e){
                        	vcOptBoardNo.style.css("font-weight", "bold");
                        });
                        
                        vcOptBoardNo.addEventListener("mouseleave", function(e){
                            vcOptBoardNo.style.css("font-weight", "");
                        });
                        
                        vcOptBoardNo.addEventListener("click", function(e){
                        	console.log("클릭한 게시판 글번호 == [" + boardNo + "]");
                        	console.log("클릭한 게시판 종류 == [" + boardType + "]");
                        	
                        	// "01" : 솔로봇
                        	if (boardType == "01") {
                        	   console.log("솔로봇 게시글 입니다.");
                        	   
                        	   util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbssolList2", "솔로봇게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                        	       if (typeof pcEmb.isFloated == "function") {
                                       pcEmb.ready(function() {
                                           if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                               pcEmb.callAppMethod("evdyDscsnList", {'SolrobotNo': boardNo, 'BoardEtcType' : '01'});
                                           }
                                       })
                                   } else {
                                       if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                           pcEmb.callAppMethod("evdyDscsnList", {'SolrobotNo': boardNo, 'BoardEtcType' : '01'});
                                       }
                                   }
                               });
                        	
                        	// "03" : 이음-e
                        	} else if (boardType == "03") { 
                        	    console.log("이음-e 게시글 입니다.");
                        	    
                        	    util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbssimList2", "기타 댓글상담", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                        	        if (typeof pcEmb.isFloated == "function") {
                                        pcEmb.ready(function() {
                                            if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                                pcEmb.callAppMethod("evdyDscsnList", {'BoardEtcNo': boardNo, 'BoardEtcType' : '03'});
                                            }
                                        })
                                    } else {
                                        if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                            pcEmb.callAppMethod("evdyDscsnList", {'BoardEtcNo': boardNo, 'BoardEtcType' : '03'});
                                        }
                                    }
                                });
                        	
                        	// "05" : 비밀
                        	} else if (boardType == "05") {
                        	    console.log("비밀 게시글 입니다.");
                        	    
                        	    util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbscttList2", "비밀게시판", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                                   if (typeof pcEmb.isFloated == "function") {
                                       pcEmb.ready(function() {
                                           if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                               pcEmb.callAppMethod("evdyDscsnList", {'BoardSecNo': boardNo, 'BoardEtcType' : '05'});
                                           }
                                       })
                                   } else {
                                       if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                           pcEmb.callAppMethod("evdyDscsnList", {'BoardSecNo': boardNo, 'BoardEtcType' : '05'});
                                       }
                                   }
                               });
                        	
                        	// "15" : 자녀맘터치 
                        	} else if (boardType == "15") {
                        	    console.log("자녀맘터치 게시글 입니다.");
                        	    
                        	    util.openMainMenu(app, "app/couns/constt/medscsnntabrd/bbssimList2", "기타 댓글상담", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
                                   if (typeof pcEmb.isFloated == "function") {
                                       pcEmb.ready(function() {
                                           if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                               pcEmb.callAppMethod("evdyDscsnList", {'BoardEtcNo': boardNo, 'BoardEtcType' : '15'});
                                           }
                                       })
                                   } else {
                                       if (pcEmb.hasAppMethod("evdyDscsnList")) {
                                           pcEmb.callAppMethod("evdyDscsnList", {'BoardEtcNo': boardNo, 'BoardEtcType' : '15'});
                                       }
                                   }
                               });
                        	    
                        	}
                        });
                        
                        subContainer.addChild(vcOptBoardNo, {
                            "colIndex" : 0,
                            "rowIndex" : 0
                        });
                        
                        var optType = new cpr.controls.Output("optType");
                        
                        if(!ValueUtil.isNull(ReteEsntalNo) || CmntCnt != "0") {
                            console.log("ReteEsntalNo 값 존재 / 답글 존재");
                            
                            if(ReteDelYn == 'N') {
                                optType.value = "O";
                                optType.style.css({
                                    "color" : "#000000",
                                    "padding-left" : "0px",
                                    "padding-right" : "0px"
                                });
                            } else {
                                optType.value = "△";
                                optType.style.css({
                                    "color" : "#0000ff",
                                    "padding-left" : "0px",
                                    "padding-right" : "0px",
                                    "font-weight" : "bold"
                                });
                            }
                            
                        } else {
                            console.log("빈값이다. / 답글 X");
                            
                            if(ReteDelYn == 'N') {
                                optType.value = "X";
                                optType.style.css({
                                    "color" : "#ff0000",
                                    "padding-left" : "0px",
                                    "padding-right" : "0px"
                                });
                            } else {
                               optType.value = "△";
                               optType.style.css({
                                    "color" : "#0000ff",
                                    "padding-left" : "0px",
                                    "padding-right" : "0px",
                                    "font-weight" : "bold"
                                });
                            }
                            
                        }
                        
                        subContainer.addChild(optType, {
                            "colIndex" : 1,
                            "rowIndex" : 0
                        });
                    
                        var optSub = new cpr.controls.Output("optSub");
                        optSub.value = ")";
                        optSub.style.css({
                            "padding-left" : "0px"
                        });
                        
                        subContainer.addChild(optSub, {
                           "colIndex" : 2,
                           "rowIndex" : 0 
                        });
                        
                    })(vcGrpForm);
                    
                    container.addChild(vcGrpForm, {
                       "autoSize" : "width",
                       "width" : "40px",
                       "height" : "25px"
                    });
                });
                
            })(vcGrpFlow);
            
            var vnColIdx = 1;
            switch(type) {
                case "01" : vnColIdx = 2;   // 솔로봇
                    break;
                case "03" : vnColIdx = 3;   // 이음-e
                    break;
                case "05" : vnColIdx = 1;   // 비밀
                    break;
                case "15" : vnColIdx = 4;   // 자녀맘터치
                    break;    
            }
            
            // 생성된 그룹을 부모 그룹에 넣어줍니다.
            vcGrpDscsnAltmnt.addChild(vcGrpFlow, {
            	"colIndex" : vnColIdx,
            	"rowIndex" : idx + 1       // 헤더 로우 + 1
            });
            
        });
        
    });
}
